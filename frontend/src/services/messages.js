// Store messages independently of the selected language so switching languages
// also updates a notification that is already visible.
const translations = {
  "Reservation confirmed.": "تم تأكيد الحجز.",
  "Reservation cancelled.": "تم إلغاء الحجز.",
  "Created successfully.": "تم الإنشاء بنجاح.",
  "Changes saved.": "تم حفظ التغييرات.",
  "Trip saved.": "تم حفظ الرحلة.",
  "Check your email to confirm your account.": "تحقق من بريدك لتأكيد الحساب.",
  "You already have a reservation for this trip.": "لديك حجز لهذه الرحلة بالفعل.",
  "This trip is full. Please choose another trip.": "هذه الرحلة مكتملة. يرجى اختيار رحلة أخرى.",
  "This trip is no longer available.": "هذه الرحلة لم تعد متاحة.",
  "Choose a boarding stop before the last stop.": "اختر محطة صعود قبل المحطة الأخيرة.",
  "Reservation saved, but seat availability could not refresh. Please refresh the page.": "تم حفظ الحجز، لكن تعذر تحديث المقاعد المتاحة. يرجى تحديث الصفحة.",
  "Conflict": "يتعارض هذا الطلب مع البيانات الحالية. يرجى تحديث الصفحة والمحاولة مجددًا.",
  "Invalid request": "الطلب غير صالح.",
  "Authentication required": "يرجى تسجيل الدخول.",
  "Access denied": "ليس لديك صلاحية لهذا الإجراء.",
  "Resource not found": "البيانات المطلوبة غير موجودة.",
  "Database request failed": "تعذر إتمام الطلب. يرجى المحاولة مجددًا.",
  "Database service unavailable": "الخدمة غير متاحة مؤقتًا. يرجى المحاولة مجددًا.",
  "Please sign in again.": "يرجى تسجيل الدخول مجددًا.",
  "Request failed.": "تعذر إتمام الطلب.",
  "Cannot reach FastAPI. Check that the backend is running.": "تعذر الاتصال بالخدمة. يرجى المحاولة مجددًا.",
  "Geolocation unavailable.": "تحديد الموقع غير متاح.",
  "Location permission denied or unavailable.": "إذن الموقع مرفوض أو الموقع غير متاح.",
};

export function localizeMessage(message, lang) {
  const english = Object.keys(translations).find(
    (key) => key === message || translations[key] === message,
  );
  return english ? (lang === "ar" ? translations[english] : english) : message;
}

export function reservationStatus(status, lang) {
  const labels = { confirmed: "مؤكد", cancelled: "ملغى" };
  return lang === "ar" ? labels[status] || status : status;
}
