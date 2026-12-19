import React, { useState } from "react";

export function DemoSignIn({ t, onContinue }) {
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const submit = (e) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"))
      .trim()
      .toLowerCase();
    let identities = [];
    try {
      identities = JSON.parse(
        localStorage.getItem("campusflow-identities") || "[]",
      );
    } catch {}
    if (register) {
      if (!identities.includes(email)) identities.push(email);
      localStorage.setItem("campusflow-identities", JSON.stringify(identities));
    } else if (!identities.includes(email)) {
      setError(
        t("Register a demo account first.", "سجل حسابًا تجريبيًا أولاً."),
      );
      return;
    }
    onContinue(email);
  };
  return (
    <>
      <h2>
        {register
          ? t("Student registration", "تسجيل الطالب")
          : t("Student sign in", "دخول الطالب")}
      </h2>
      <p>
        {t(
          "Local demo identity only. No password is stored.",
          "هوية تجريبية محلية فقط. لا يتم تخزين كلمة مرور.",
        )}
      </p>
      <form onSubmit={submit}>
        <label className="field">
          {t("University email", "البريد الجامعي")}
          <input name="email" type="email" required autoFocus />
        </label>
        {error && (
          <p className="red" role="alert">
            {error}
          </p>
        )}
        <button className="primary">
          {register
            ? t("Create demo account", "إنشاء حساب تجريبي")
            : t("Sign in", "تسجيل الدخول")}
        </button>
      </form>
      <button
        className="text-button"
        onClick={() => {
          setRegister(!register);
          setError("");
        }}
      >
        {register
          ? t("Already registered? Sign in", "لديك حساب؟ سجل الدخول")
          : t("Create a demo account", "إنشاء حساب تجريبي")}
      </button>
    </>
  );
}
