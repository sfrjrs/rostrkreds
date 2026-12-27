"use client";

import { useState } from "react";

export function BioBlock({ bio }: { bio: string }) {
  const [open, setOpen] = useState(false);
  const long = bio.length > 360;
  return (
    <div style={{ maxWidth: 640 }}>
      <p
        style={{
          margin: 0,
          display: "-webkit-box",
          WebkitLineClamp: !open && long ? 6 : "unset",
          WebkitBoxOrient: "vertical",
          overflow: !open && long ? "hidden" : "visible",
        }}
      >
        {bio}
      </p>
      {long ? (
        <button type="button" className="rk-btn rk-btn-ghost" onClick={() => setOpen((value) => !value)} style={{ paddingLeft: 0 }}>
          {open ? "Less" : "More"}
        </button>
      ) : null}
    </div>
  );
}
