"use client";

import { useRef, useState, type FormEvent, type PointerEvent } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

type DocType = "id_front" | "id_back" | "id_selfie";
type UploadState = Record<DocType, boolean>;

const DOC_LABELS: Record<DocType, string> = {
  id_front: "Upload ID Front",
  id_back: "Upload ID Back",
  id_selfie: "Take Selfie",
};

export default function IntakePage() {
  const params = useParams<{ shoot_id: string }>();
  const shootId = params.shoot_id;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [legalFirstName, setLegalFirstName] = useState("");
  const [legalLastName, setLegalLastName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [uploadState, setUploadState] = useState<UploadState>({
    id_front: false,
    id_back: false,
    id_selfie: false,
  });
  const [status, setStatus] = useState("");
  const [drawing, setDrawing] = useState(false);

  async function handleDocUpload(docType: DocType, file: File | null) {
    if (!file) return;
    setStatus("");
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setStatus("Sign in required before intake upload.");
      return;
    }

    const timestamp = file.lastModified;
    const storagePath = `${shootId}/${user.id}/${docType}-${timestamp}.jpg`;
    const { error: uploadError } = await supabase.storage
      .from("locker_files")
      .upload(storagePath, file, {
        upsert: false,
      });

    if (uploadError) {
      setStatus(uploadError.message);
      return;
    }

    const { error: documentError } = await supabase.from("documents").insert({
      user_id: user.id,
      doc_type: docType,
      storage_path: storagePath,
    });

    if (documentError) {
      setStatus(documentError.message);
      return;
    }

    setUploadState((previous) => ({ ...previous, [docType]: true }));
  }

  function pointerPosition(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  function beginDraw(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const position = pointerPosition(event);
    if (!canvas || !position) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    context.strokeStyle = "#000000";
    context.lineWidth = 2;
    context.lineJoin = "round";
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(position.x, position.y);
    setDrawing(true);
  }

  function draw(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawing) return;
    const canvas = canvasRef.current;
    const position = pointerPosition(event);
    if (!canvas || !position) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    context.lineTo(position.x, position.y);
    context.stroke();
  }

  function endDraw() {
    setDrawing(false);
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setStatus("Sign in required before final submit.");
      return;
    }

    const signature = canvasRef.current?.toDataURL("image/png") ?? "";
    if (!signature) {
      setStatus("Signature is required.");
      return;
    }

    const { error: profileError } = await supabase.from("profiles").upsert({
      id: user.id,
      legal_first_name: legalFirstName,
      legal_last_name: legalLastName,
      date_of_birth: dateOfBirth,
      email: user.email,
    });

    if (profileError) {
      setStatus(profileError.message);
      return;
    }

    const { error: participantError } = await supabase
      .from("shoot_participants")
      .insert({
        shoot_id: shootId,
        performer_id: user.id,
        signature_data: signature,
        status: "submitted",
      });

    if (participantError) {
      setStatus(participantError.message);
      return;
    }

    setStatus("Intake secured.");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-6 py-10">
      <h1 className="text-5xl">Performer Intake</h1>
      <p className="brutal-card p-4 text-xs">Shoot ID: {shootId}</p>

      <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
        <div className="brutal-card grid gap-4 p-6">
          <label className="text-xs font-bold">
            Legal First Name
            <input
              className="brutal-input mt-2 w-full p-3"
              value={legalFirstName}
              onChange={(event) => setLegalFirstName(event.target.value)}
              required
            />
          </label>
          <label className="text-xs font-bold">
            Legal Last Name
            <input
              className="brutal-input mt-2 w-full p-3"
              value={legalLastName}
              onChange={(event) => setLegalLastName(event.target.value)}
              required
            />
          </label>
          <label className="text-xs font-bold">
            Date of Birth
            <input
              type="date"
              className="brutal-input mt-2 w-full p-3"
              value={dateOfBirth}
              onChange={(event) => setDateOfBirth(event.target.value)}
              required
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {(Object.keys(DOC_LABELS) as DocType[]).map((docType) => (
            <label
              key={docType}
              className={`brutal-card cursor-pointer p-4 text-xs font-bold ${
                uploadState[docType] ? "bg-kelly text-white" : "bg-white"
              }`}
            >
              {uploadState[docType] ? "[File Secured]" : DOC_LABELS[docType]}
              <input
                type="file"
                accept="image/*"
                className="mt-2 block w-full text-[10px]"
                onChange={(event) =>
                  handleDocUpload(docType, event.target.files?.[0] ?? null)
                }
              />
            </label>
          ))}
        </div>

        <div className="brutal-card flex flex-col gap-3 p-4">
          <p className="text-xs font-bold">Digital Signature</p>
          <canvas
            ref={canvasRef}
            width={700}
            height={220}
            className="border-4 border-black bg-white"
            onPointerDown={beginDraw}
            onPointerMove={draw}
            onPointerUp={endDraw}
            onPointerLeave={endDraw}
          />
          <button
            type="button"
            className="brutal-btn w-fit bg-white px-3 py-2 text-xs font-bold"
            onClick={clearSignature}
          >
            Clear Signature
          </button>
        </div>

        <button
          type="submit"
          className="brutal-btn bg-kelly p-4 text-xl font-bold text-white hover:bg-kelly-hover"
        >
          Secure Intake Submission
        </button>
      </form>

      {status ? <p className="brutal-card p-4 text-xs">{status}</p> : null}
    </main>
  );
}
