"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import type { IScannerControls } from "@zxing/browser";
import { usePassScanner, type StaffRequest } from "@/hooks/use-pass-admin";
import { passTypesLabel, type PassCategory } from "@/app/api/(modules)/v1/passes/passes.types";
import { Actions, Field, string } from "./fields";

export function PassScanner({ request, onCheck, catalog }: {
  catalog: PassCategory[];
  request: StaffRequest; onCheck: () => Promise<void>;
}): ReactElement {
  const scanner = usePassScanner(request, onCheck);
  const video = useRef<HTMLVideoElement>(null);
  const controls = useRef<IScannerControls | null>(null);
  const generation = useRef(0);
  const [camera, setCamera] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [code, setCode] = useState("");

  function stopCamera(): void {
    generation.current += 1;
    controls.current?.stop();
    controls.current = null;
    if (video.current?.srcObject instanceof MediaStream) {
      for (const track of video.current.srcObject.getTracks()) track.stop();
      video.current.srcObject = null;
    }
    setCamera(false);
  }

  useEffect((): (() => void) => {
    const preview = video.current;
    return (): void => {
      generation.current += 1;
      controls.current?.stop();
      if (preview?.srcObject instanceof MediaStream) {
        for (const track of preview.srcObject.getTracks()) track.stop();
      }
    };
  }, []);

  async function startCamera(): Promise<void> {
    if (!video.current) return;
    stopCamera();
    const sequence = generation.current;
    const preview = video.current;
    setCamera(true);
    setCameraError("");
    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      if (sequence !== generation.current) return;
      const active = await new BrowserQRCodeReader().decodeFromConstraints(
        { audio: false, video: { facingMode: { ideal: "environment" } } }, preview,
        (result, _failure, running): void => {
          if (!result || sequence !== generation.current) return;
          const value = result.getText().trim();
          running.stop();
          stopCamera();
          setCode(value);
          void scanner.verify(value);
        },
      );
      if (sequence !== generation.current) active.stop();
      else controls.current = active;
    } catch {
      if (sequence !== generation.current) return;
      stopCamera();
      setCameraError("Camera unavailable. Enter the pass code below.");
    }
  }

  return <section className="odd-editor">
    <h3>Verify a pass</h3>
    <video ref={video} muted playsInline hidden={!camera} className="odd-pass-camera" aria-label="QR scan preview" />
    <div><button type="button" disabled={scanner.busy} onClick={(): void => {
      if (camera) stopCamera();
      else void startCamera();
    }}>{camera ? "Stop camera" : "Scan with camera"}</button></div>
    {cameraError && <p role="alert">{cameraError}</p>}
    <form className="odd-fields" onSubmit={(event): void => {
      event.preventDefault();
      stopCamera();
      void scanner.verify(string(new FormData(event.currentTarget), "code"));
    }}>
      <Field name="code" label="Pass code" value={code} onChange={(event): void => setCode(event.target.value)} required maxLength={43} autoComplete="off" />
      <Actions><button className="odd-primary" disabled={scanner.busy}>{scanner.busy ? "Checking…" : "Verify code"}</button></Actions>
    </form>
    {scanner.error && <p role="alert">{scanner.error}</p>}
    {scanner.result && <div role="status">
      {scanner.result.status === "valid" ? <><strong>Valid pass</strong><p>Pass: {passTypesLabel(scanner.result.passes, catalog)}</p><p>{scanner.result.name}</p><p>{scanner.result.email}</p></>
        : <strong>{scanner.result.status === "revoked" ? "Revoked pass" : scanner.result.status === "expired" ? "Expired pass" : "Pass code not found"}</strong>}
    </div>}
  </section>;
}
