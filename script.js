const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let animationFrame = 0;

const cancelScroll = () => {
  if (animationFrame) {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  }
};

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.getElementById(link.hash.slice(1));

    if (!target) {
      return;
    }

    event.preventDefault();

    if (
      window.location.protocol !== "file:" &&
      window.location.hash !== link.hash
    ) {
      window.history.pushState(null, "", link.hash);
    }

    cancelScroll();

    const startY = window.scrollY;
    const scrollMargin = Number.parseFloat(
      window.getComputedStyle(target).scrollMarginTop,
    ) || 0;
    const targetY = Math.max(
      0,
      target.getBoundingClientRect().top + startY - scrollMargin,
    );

    if (reducedMotion.matches || Math.abs(targetY - startY) < 1) {
      window.scrollTo(0, targetY);
      return;
    }

    const duration = Math.min(
      1200,
      Math.max(650, Math.abs(targetY - startY) / 2),
    );
    const startTime = performance.now();

    const animateScroll = (currentTime) => {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const easedProgress = 0.5 - Math.cos(Math.PI * progress) / 2;

      window.scrollTo(0, startY + (targetY - startY) * easedProgress);

      if (progress < 1) {
        animationFrame = window.requestAnimationFrame(animateScroll);
      } else {
        animationFrame = 0;
      }
    };

    animationFrame = window.requestAnimationFrame(animateScroll);
  });
});

const reservationDialog = document.querySelector("#reservation-dialog");
const bookingButton = document.querySelector(".booking-button");
const closeReservationDialog = document.querySelector(".reservation-dialog-close");
const conditionsCheckbox = document.querySelector("#reservation-conditions");
const continueToCalendar = document.querySelector(".reservation-continue");
const calendarSection = document.querySelector(".reservation-calendar");
const calendarMonthLabel = document.querySelector(".calendar-month");
const calendarDays = document.querySelector(".calendar-days");
const calendarSelection = document.querySelector(".calendar-selection");
const previousMonthButton = document.querySelector('[data-calendar-step="-1"]');
const nextMonthButton = document.querySelector('[data-calendar-step="1"]');

const today = new Date();
today.setHours(0, 0, 0, 0);
const firstCalendarMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let displayedMonth = new Date(firstCalendarMonth);
let selectedDate = null;

const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatReadableDate = (date) =>
  new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);

const isDemoAvailable = (date) => {
  const dayOfMonth = date.getDate();
  const isSampleWeekend =
    [0, 6].includes(date.getDay()) &&
    [2, 4].includes(Math.ceil(dayOfMonth / 7));
  const isHolidayClosure =
    date.getMonth() === 7 ||
    (date.getMonth() === 11 && dayOfMonth >= 24) ||
    (date.getMonth() === 0 && dayOfMonth <= 10);

  return (
    date >= today &&
    !isHolidayClosure &&
    ![1, 2].includes(date.getDay()) &&
    isSampleWeekend
  );
};

const renderCalendar = () => {
  const year = displayedMonth.getFullYear();
  const month = displayedMonth.getMonth();
  const monthStartOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const lastCalendarMonth = new Date(
    firstCalendarMonth.getFullYear(),
    firstCalendarMonth.getMonth() + 5,
    1,
  );

  calendarMonthLabel.textContent = new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
  }).format(displayedMonth);
  previousMonthButton.disabled = displayedMonth <= firstCalendarMonth;
  nextMonthButton.disabled = displayedMonth >= lastCalendarMonth;
  calendarDays.replaceChildren();

  for (let blank = 0; blank < monthStartOffset; blank += 1) {
    const emptyCell = document.createElement("span");
    emptyCell.className = "calendar-empty";
    calendarDays.append(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const dayButton = document.createElement("button");
    const available = isDemoAvailable(date);

    dayButton.className = "calendar-day";
    dayButton.type = "button";
    dayButton.textContent = String(day);
    dayButton.setAttribute("aria-label", `${formatReadableDate(date)}${available ? ", sample available" : ", unavailable"}`);
    dayButton.disabled = !available;

    if (available) {
      dayButton.classList.add("is-available");
      dayButton.addEventListener("click", () => {
        selectedDate = date;
        calendarSelection.textContent = `Selected date: ${formatReadableDate(date)}.`;
        calendarDays
          .querySelector(".is-selected")
          ?.classList.remove("is-selected");
        dayButton.classList.add("is-selected");
        dayButton.setAttribute("aria-pressed", "true");
      });
    }

    if (selectedDate && formatDateKey(selectedDate) === formatDateKey(date)) {
      dayButton.classList.add("is-selected");
      dayButton.setAttribute("aria-pressed", "true");
    }

    calendarDays.append(dayButton);
  }
};

bookingButton.addEventListener("click", () => {
  reservationDialog.showModal();
});

closeReservationDialog.addEventListener("click", () => {
  reservationDialog.close();
});

reservationDialog.addEventListener("click", (event) => {
  if (event.target === reservationDialog) {
    reservationDialog.close();
  }
});

conditionsCheckbox.addEventListener("change", () => {
  continueToCalendar.disabled = !conditionsCheckbox.checked;
});

continueToCalendar.addEventListener("click", () => {
  calendarSection.hidden = false;
  continueToCalendar.hidden = true;
  conditionsCheckbox.disabled = true;
  renderCalendar();
  calendarSection.scrollIntoView({ block: "start", behavior: "smooth" });
});

previousMonthButton.addEventListener("click", () => {
  displayedMonth = new Date(
    displayedMonth.getFullYear(),
    displayedMonth.getMonth() - 1,
    1,
  );
  renderCalendar();
});

nextMonthButton.addEventListener("click", () => {
  displayedMonth = new Date(
    displayedMonth.getFullYear(),
    displayedMonth.getMonth() + 1,
    1,
  );
  renderCalendar();
});

window.addEventListener("wheel", cancelScroll, { passive: true });
window.addEventListener("touchstart", cancelScroll, { passive: true });
window.addEventListener("keydown", (event) => {
  const scrollKeys = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "];

  if (scrollKeys.includes(event.key)) {
    cancelScroll();
  }
});