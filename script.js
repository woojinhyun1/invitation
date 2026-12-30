// TODO: 아래 값은 모두 임시다. 정해지면 바꾸고 isDraft를 false로 한다.
// index.html의 <title>, description, og: 태그도 함께 고친다.
const EVENT = {
  isDraft: true, // true이면 화면 맨 위에 임시 안내를 보여준다
  name: "TODO 행사명",
  startsAt: "2027-05-01T14:00:00+09:00", // TODO 일시 (한국 시간대 +09:00 유지)
  place: "TODO 장소명 (임시: 서울시청)",
  address: "서울특별시 중구 세종대로 110", // TODO 주소
  lat: 37.5663, // TODO 위도
  lng: 126.9779, // TODO 경도
  message: "TODO 인사말\n소중한 분들을 모시고\n뜻깊은 시간을 함께하고자 합니다.\n오셔서 자리를 빛내 주세요.",
};

const DAY = 24 * 60 * 60 * 1000;
const KST_OFFSET = 9 * 60 * 60 * 1000;
const byId = (id) => document.getElementById(id);

// 한국 날짜를 하루에 1씩 커지는 번호로 바꾼다.
const koreanDay = (time) => Math.floor((time + KST_OFFSET) / DAY);

function fillEventInfo() {
  const date = new Date(EVENT.startsAt).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
    hour: "numeric",
    minute: "2-digit",
  });

  const values = { ...EVENT, date };
  document.querySelectorAll("[data-event]").forEach((element) => {
    element.textContent = values[element.dataset.event];
  });
  document.querySelector("time").dateTime = EVENT.startsAt;
  byId("draft").hidden = !EVENT.isDraft;
}

function fillMap() {
  const { lat, lng } = EVENT;
  const place = encodeURIComponent(EVENT.place);
  const address = encodeURIComponent(EVENT.address);
  byId("map").src = `https://maps.google.com/maps?q=${lat},${lng}&z=17&hl=ko&output=embed`;
  byId("kakao-map").href = `https://map.kakao.com/link/map/${place},${lat},${lng}`;
  byId("naver-map").href = `https://map.naver.com/p/search/${address}`;
}

function updateDday() {
  const now = Date.now();
  const start = new Date(EVENT.startsAt).getTime();
  const daysLeft = koreanDay(start) - koreanDay(now);
  const started = now >= start;

  if (daysLeft > 0) {
    byId("dday").textContent = `D-${daysLeft}`;
    byId("dday-note").textContent = "곧 만나요";
  } else if (daysLeft === 0) {
    byId("dday").textContent = "D-Day";
    byId("dday-note").textContent = "오늘 만나요";
  } else {
    byId("dday").textContent = "감사합니다";
    byId("dday-note").textContent = "행사가 끝났습니다";
  }

  byId("countdown").hidden = started;
  if (started) {
    byId("countdown-title").textContent =
      daysLeft === 0 ? "행사가 시작되었습니다" : "함께해 주셔서 감사합니다";
    return;
  }

  byId("countdown-title").textContent = "행사까지 남은 시간";
  const seconds = Math.ceil((start - now) / 1000);
  const twoDigits = (number) => String(number).padStart(2, "0");
  byId("days").textContent = Math.floor(seconds / 86400);
  byId("hours").textContent = twoDigits(Math.floor(seconds / 3600) % 24);
  byId("minutes").textContent = twoDigits(Math.floor(seconds / 60) % 60);
  byId("seconds").textContent = twoDigits(seconds % 60);
}

function applyTheme(theme) {
  const neon = theme === "neon";
  document.documentElement.dataset.theme = theme;
  byId("theme-toggle").textContent = neon ? "기본 모드" : "네온 모드"; // 누르면 바뀔 모드
  document.querySelector('meta[name="theme-color"]').content = neon ? "#120726" : "#f8c9cb";
}

function toggleTheme() {
  const theme = document.documentElement.dataset.theme === "neon" ? "basic" : "neon";
  applyTheme(theme);
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // 저장이 막힌 브라우저에서는 이번 방문에만 적용한다.
  }
}

applyTheme(document.documentElement.dataset.theme || "basic");
byId("theme-toggle").addEventListener("click", toggleTheme);
fillEventInfo();
updateDday();
setInterval(updateDday, 1000);
fillMap();
