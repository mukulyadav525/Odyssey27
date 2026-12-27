"use client";

import { useState, type MouseEvent } from "react";

function directionsUrl(destination: string, origin?: string) {
  const url = new URL("https://www.google.com/maps/dir/");
  url.searchParams.set("api", "1");
  url.searchParams.set("destination", destination);
  if (origin) url.searchParams.set("origin", origin);
  return url.toString();
}

export function CampusDirections({ destination }: { destination: string }) {
  const [status, setStatus] = useState<"idle" | "locating" | "denied" | "unavailable">("idle");

  function showDirections({ currentTarget }: MouseEvent<HTMLButtonElement>) {
    if (!navigator.geolocation) {
      setStatus("unavailable");
      return;
    }

    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (currentTarget.isConnected) {
          window.location.assign(directionsUrl(destination, `${coords.latitude},${coords.longitude}`));
        }
      },
      (error) => {
        if (currentTarget.isConnected) setStatus(error.code === error.PERMISSION_DENIED ? "denied" : "unavailable");
      },
      { timeout: 10000, maximumAge: 0 },
    );
  }

  return (
    <div className="find-directions">
      <div className="btns">
        <button type="button" className="btn btn-cream" onClick={showDirections} disabled={status === "locating"}>
          {status === "locating" ? "Finding your location…" : "Directions from my location"}
        </button>
        {(status === "denied" || status === "unavailable") && (
          <a className="btn btn-line" href={directionsUrl(destination)}>Enter a starting point</a>
        )}
      </div>
      <p role="status">
        {status === "locating" && "Finding your location."}
        {status === "denied" && "Location access is off."}
        {status === "unavailable" && "We could not find your location."}
      </p>
    </div>
  );
}
