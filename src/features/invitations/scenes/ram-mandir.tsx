import s from "./ram-mandir.module.css";

export function RamMandir() {
  return (
    <div className={s.journey} aria-hidden>
      <div className={s.sanctum}>
        <div className={s.shrine}>
          <div className={s.murti} />
        </div>
      </div>
      <div className={s.exterior}>
        <div className={s.doors}>
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}
