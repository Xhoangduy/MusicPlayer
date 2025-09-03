$ = document.querySelector.bind(document);
$$ = document.querySelectorAll.bind(document);

const PLAYER_STORAGE_KEY = "";
const heading = $("header h2");
const cdThumb = $(".cd-thumb");
const audio = $("#audio");
const cd = $(".cd");
const playBtn = $(".btn-toggle-play");
const player = $(".player");
const progress = $("#progress");
const nextBtn = $(".btn-next");
const prevBtn = $(".btn-prev");
const randomBtn = $(".btn-random");
const repeatBtn = $(".btn-repeat");
const playlist = $(".playlist");
const app = {
  currentIndex: 0,
  isPlaying: false,
  isRandom: false,
  isRepeat: false,
  config: JSON.parse(localStorage.getItem(PLAYER_STORAGE_KEY)) || {},
  songs: [
    {
      name: "Click Pow Get Down",
      singer: "Raftaar x Fortnite",
      path: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      image: "https://i.ytimg.com/vi/jTLhQf5KJSc/maxresdefault.jpg",
    },
    {
      name: "Tu Phir Se Aana",
      singer: "Raftaar x Salim Merchant x Karma",
      path: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
      image:
        "https://1.bp.blogspot.com/-kX21dGUuTdM/X85ij1SBeEI/AAAAAAAAKK4/feboCtDKkls19cZw3glZWRdJ6J8alCm-gCNcBGAsYHQ/s16000/Tu%2BAana%2BPhir%2BSe%2BRap%2BSong%2BLyrics%2BBy%2BRaftaar.jpg",
    },
    {
      name: "Naachne Ka Shaunq",
      singer: "Raftaar x Brobha V",
      path: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
      image: "https://i.ytimg.com/vi/QvswgfLDuPg/maxresdefault.jpg",
    },
    {
      name: "Mantoiyat",
      singer: "Raftaar x Nawazuddin Siddiqui",
      path: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
      image:
        "https://a10.gaanacdn.com/images/song/39/24225939/crop_480x480_1536749130.jpg",
    },
    {
      name: "Aage Chal",
      singer: "Raftaar",
      path: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
      image:
        "https://a10.gaanacdn.com/images/albums/72/3019572/crop_480x480_3019572.jpg",
    },

    {
      name: "Feeling You",
      singer: "Raftaar x Harjas",
      path: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
      image:
        "https://a10.gaanacdn.com/gn_img/albums/YoEWlabzXB/oEWlj5gYKz/size_xxl_1586752323.webp",
    },
  ],
  setConfig: function (key, value) {
    this.config[key] = value;
    localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(this.config));
  },
  render: function () {
    const htmls = this.songs.map((song, index) => {
      return `
                        <div class="song ${
                          index === this.currentIndex ? "active" : ""
                        }" data-index="${index}">
                            <div class="thumb"
                                style="background-image: url('${song.image}')">
                            </div>
                            <div class="body">
                                <h3 class="title">${song.name}</h3>
                                <p class="author">${song.singer}</p>
                            </div>
                            <div class="option">
                                <i class="fas fa-ellipsis-h"></i>
                            </div>
                        </div>
                    `;
    });
    playlist.innerHTML = htmls.join("");
  },
  defineProperties: function () {
    Object.defineProperty(this, "currentSong", {
      get: function () {
        return this.songs[this.currentIndex];
      },
    });
  },
  handleEvents: function () {
    const _this = this;
    const cdWidth = cd.offsetWidth;

    //Xử lý CD quay / dừng
    const cdThumbAnimate = cdThumb.animate([{ transform: "rotate(360deg)" }], {
      duration: 10000, //10 giây
      iterations: Infinity, //lặp vô hạn
    });
    cdThumbAnimate.pause(); //Dừng quay CD khi mới load trang

    //Xử lý phóng to nhỏ CD
    document.onscroll = function () {
      const scrollTop =
        document.documentElement.scrollTop || document.body.scrollTop;
      const newCdWidth = cdWidth - scrollTop;
      cd.style.width = newCdWidth > 0 ? newCdWidth + "px" : 0;
      cd.style.opacity = newCdWidth / cdWidth;
    };

    //Xử lý khi click play
    playBtn.onclick = function () {
      if (_this.isPlaying) {
        audio.pause();
      } else {
        audio.play();
      }
    };

    // Khi nhạc phát
    audio.onplay = function () {
      _this.isPlaying = true;
      player.classList.add("playing");
      cdThumbAnimate.play(); //Bắt đầu quay CD
    };

    // Khi nhạc dừng
    audio.onpause = function () {
      _this.isPlaying = false;
      player.classList.remove("playing");
      cdThumbAnimate.pause(); //Dừng quay CD
    };

    // Khi tiến độ bài hát thay đổi
    audio.ontimeupdate = function () {
      if (audio.duration) {
        const progressPercent = Math.floor(
          (audio.currentTime / audio.duration) * 100
        );
        progress.value = progressPercent;
      }
    };

    //Xử lý khi tua bài hát
    progress.onchange = function (e) {
      const seekTime = (audio.duration / 100) * e.target.value;
      audio.currentTime = seekTime;
    };

    //Xử lý khi next bài hát
    nextBtn.onclick = function () {
      if (_this.isRandom) {
        _this.playRandomSong();
      } else {
        _this.nextSong();
      }
      audio.play().catch(() => {}); //Bắt lỗi nếu không thể phát nhạc
      _this.render(); //Cập nhật lại giao diện playlist
      _this.scrollToActiveSong(); //Cuộn đến bài hát đang phát
    };

    //Xử lý khi prev bài hát
    prevBtn.onclick = function () {
      if (_this.isRandom) {
        _this.playRandomSong();
      } else {
        _this.prevSong();
      }
      audio.play().catch(() => {}); //Bắt lỗi nếu không thể phát nhạc
      _this.render(); //Cập nhật lại giao diện playlist
      _this.scrollToActiveSong(); //Cuộn đến bài hát đang phát
    };

    //Xử lý khi random bài hát
    randomBtn.onclick = function () {
      _this.isRandom = !_this.isRandom;
      _this.setConfig("isRandom", _this.isRandom); //Lưu trạng thái random vào localStorage
      randomBtn.classList.toggle("active", _this.isRandom);
    };

    //Xử lý khi lặp lại bài hát
    repeatBtn.onclick = function () {
      _this.isRandom = false; //Tắt chế độ random khi bật chế độ lặp lại
      _this.setConfig("isRepeat", !_this.isRepeat); //Lưu trạng thái lặp lại vào localStorage
      _this.isRepeat = !_this.isRepeat;
      repeatBtn.classList.toggle("active", _this.isRepeat);
    };

    //Xử lý khi kết thúc bài hát
    audio.onended = function () {
      if (_this.isRepeat) {
        audio.play(); //Phát lại bài hát hiện tại
      } else {
        nextBtn.click(); //Tự động chuyển sang bài hát tiếp theo
      }
      audio.play().catch(() => {}); //Bắt lỗi nếu không thể phát nhạc
    };

    //Lắng nghe hành vi click vào playlist
    playlist.onclick = function (e) {
      if (
        e.target.closest(".song:not(.active)") ||
        e.target.closest(".option")
      ) {
        const songNode = e.target.closest(".song:not(.active)");
        _this.currentIndex = Array.from($$(".song")).indexOf(songNode);
        _this.loadCurrentSong();
        audio.play().catch(() => {}); //Bắt lỗi nếu không thể phát nhạc
        _this.render(); //Cập nhật lại giao diện playlist
        _this.scrollToActiveSong(); //Cuộn đến bài hát đang phát
      }
    };
  },
  loadCurrentSong: function () {
    heading.textContent = this.currentSong.name;
    cdThumb.style.backgroundImage = `url('${this.currentSong.image}')`;
    audio.src = this.currentSong.path;
  },

  scrollToActiveSong: function () {
    setTimeout(() => {
      const activeSong = $(".song.active");
      if (activeSong) {
        activeSong.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }
    }, 300);
  },
  loadConfig: function () {
    this.isRandom = this.config.isRandom;
    this.isRepeat = this.config.isRepeat;
  },
  nextSong: function () {
    this.currentIndex++;
    if (this.currentIndex >= this.songs.length) {
      this.currentIndex = 0;
    }
    this.loadCurrentSong();
  },

  prevSong: function () {
    this.currentIndex--;
    if (this.currentIndex < 0) {
      this.currentIndex = this.songs.length - 1;
    }
    this.loadCurrentSong();
  },

  playRandomSong: function () {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * this.songs.length);
    } while (newIndex === this.currentIndex);
    this.currentIndex = newIndex;
    this.loadCurrentSong();
  },
  start: function () {
    this.loadConfig(); //Tải cấu hình từ localStorage
    //Định nghĩa các thuộc tính cho object
    this.defineProperties();

    //Lắng nghe và xử lý các sự kiện (DOM events)

    //Render playlist
    this.handleEvents();
    //Tải thông tin bài hát đầu tiên vào UI khi chạy ứng dụng
    this.loadCurrentSong();
    this.render();
    randomBtn.classList.toggle("active", this.isRandom);
    repeatBtn.classList.toggle("active", this.isRepeat);
  },
};
app.start();
