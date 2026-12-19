import s from "./khatu-shyam.module.css";

export function KhatuShyam() {
  return (
    <div className={s.temple} aria-hidden>
      <div className={s.shrine}>
        <i />
        <i />
        <i />
      </div>
      <div className={s.approach}>
        <div className={s.marble}>
          <i />
          <i />
        </div>
        <div className={s.curtains}>
          <div />
          <div />
        </div>
      </div>
    </div>
  );
}
