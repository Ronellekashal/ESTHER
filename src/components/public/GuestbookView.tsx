"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Heart,
  ImagePlus,
  Loader2,
  MessageSquareHeart,
  Mic,
  Send,
  Square,
  Trash2,
} from "lucide-react";
import type { GuestMessage } from "@/types/database";

const EMOJIS = ["❤️", "💍", "🥂", "💐", "✨", "🥳", "🕊️", "💕"];

interface GuestbookViewProps {
  initialMessages: GuestMessage[];
  coupleName: string;
  accessToken?: string | null;
  defaultAuthorName?: string | null;
}

export function GuestbookView({
  initialMessages,
  coupleName,
  accessToken,
  defaultAuthorName,
}: GuestbookViewProps) {
  const [messages, setMessages] = useState<GuestMessage[]>(initialMessages);
  const [authorName, setAuthorName] = useState(defaultAuthorName || "");
  const [message, setMessage] = useState("");
  const [emoji, setEmoji] = useState("❤️");
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // Enregistrement vocal
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    };
  }, [audioPreviewUrl]);

  const startRecording = async () => {
    setFeedback(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setFeedback({
        type: "error",
        text: "L'enregistrement vocal n'est pas pris en charge sur ce navigateur.",
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mime });
        setAudioBlob(blob);
        setAudioPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setFeedback({
        type: "error",
        text: "Accès au microphone refusé. Veuillez autoriser le micro pour enregistrer un message vocal.",
      });
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const clearAudio = () => {
    setAudioBlob(null);
    if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    setAudioPreviewUrl(null);
    setRecordSeconds(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!message.trim() && !audioBlob) {
      setFeedback({
        type: "error",
        text: "Veuillez écrire un message ou enregistrer un message vocal.",
      });
      return;
    }

    setSubmitting(true);

    try {
      let photoUrl: string | null = null;
      let photoStoragePath: string | null = null;
      let audioUrl: string | null = null;

      if (photoFile) {
        const fd = new FormData();
        fd.append("file", photoFile);
        const uploadRes = await fetch("/api/guestbook/upload", {
          method: "POST",
          body: fd,
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok) {
          setFeedback({
            type: "error",
            text: uploadJson.error || "Erreur lors de l'envoi de la photo.",
          });
          setSubmitting(false);
          return;
        }
        photoUrl = uploadJson.publicUrl;
        photoStoragePath = uploadJson.storagePath;
      }

      if (audioBlob) {
        const fd = new FormData();
        const ext = audioBlob.type.includes("mp4") ? "mp4" : "webm";
        const audioFile = new File([audioBlob], `voix-${Date.now()}.${ext}`, {
          type: audioBlob.type || "audio/webm",
        });
        fd.append("file", audioFile);
        const audioRes = await fetch("/api/guestbook/upload", {
          method: "POST",
          body: fd,
        });
        const audioJson = await audioRes.json();
        if (!audioRes.ok) {
          setFeedback({
            type: "error",
            text: audioJson.error || "Erreur lors de l'envoi du message vocal.",
          });
          setSubmitting(false);
          return;
        }
        audioUrl = audioJson.publicUrl;
      }

      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_token: accessToken || null,
          author_name: authorName.trim(),
          message: message.trim(),
          emoji,
          photo_url: photoUrl,
          photo_storage_path: photoStoragePath,
          audio_url: audioUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Impossible d'envoyer votre message.",
        });
        return;
      }

      if (data.message) {
        setMessages((prev) => [data.message as GuestMessage, ...prev]);
      }

      setMessage("");
      setPhotoFile(null);
      clearAudio();
      setFeedback({
        type: "success",
        text: "Merci infiniment pour vos félicitations ! Votre message (et/ou vocal) a bien été enregistré.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Erreur réseau lors de l'envoi de votre message.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="floral-pattern-bg py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-[0.25em] text-[#8E303D] font-semibold">
            Livre d&apos;or numérique • {coupleName}
          </span>
          <h1 className="mt-2 font-serif-title text-3xl sm:text-5xl font-bold text-[#420D1C]">
            LAISSEZ-NOUS UN MESSAGE D&apos;AMOUR ❤️
          </h1>
          <p className="mt-3 text-sm text-[#420D1C]/80">
            Écrivez vos mots doux ou enregistrez un{" "}
            <strong>message vocal</strong> pour les mariés.
          </p>
        </div>

        {/* Formulaire */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border-2 border-[#EBC1B7] p-6 sm:p-8 shadow-sm max-w-2xl mx-auto space-y-5"
        >
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#420D1C] mb-1.5">
              Votre nom ou couple
            </label>
            <input
              type="text"
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Ex. Couple Louis Kyalwe"
              className="w-full px-4 py-3 rounded-xl border border-[#EBC1B7] text-sm text-[#420D1C] focus:outline-none focus:ring-2 focus:ring-[#8E303D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#420D1C] mb-1.5">
              Choisissez un émoji
            </label>
            <div className="flex flex-wrap gap-2">
              {EMOJIS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setEmoji(item)}
                  className={`w-10 h-10 rounded-full text-xl flex items-center justify-center border transition ${
                    emoji === item
                      ? "bg-[#420D1C] border-[#420D1C] scale-110 shadow"
                      : "bg-[#FFFBF7] border-[#EBC1B7] hover:bg-[#F7E3B5]/60"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#420D1C] mb-1.5">
              Votre message écrit (ou laissez un vocal ci-dessous)
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Écrivez vos vœux de bonheur aux mariés..."
              className="w-full px-4 py-3 rounded-xl border border-[#EBC1B7] text-sm text-[#420D1C] focus:outline-none focus:ring-2 focus:ring-[#8E303D]"
            />
          </div>

          {/* Enregistreur Vocal (Voice) */}
          <div className="p-4 rounded-2xl bg-[#FFFBF7] border border-[#EBC1B7] space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#420D1C]">
              🎙️ Ou enregistrer un message vocal (Voice)
            </label>

            {!audioPreviewUrl ? (
              <div className="flex flex-wrap items-center gap-3">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#8E303D] text-white text-xs sm:text-sm font-semibold hover:bg-[#420D1C] transition cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    Enregistrer ma voix
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 text-white text-xs sm:text-sm font-semibold animate-pulse cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    Arrêter ({String(Math.floor(recordSeconds / 60)).padStart(2, "0")}:
                    {String(recordSeconds % 60).padStart(2, "0")})
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <audio controls src={audioPreviewUrl} className="w-full h-10" />
                <button
                  type="button"
                  onClick={clearAudio}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Supprimer
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#420D1C] mb-1.5">
              Ajouter une photo souvenir (facultatif)
            </label>
            <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-[#8E303D]/50 bg-[#FFFBF7] cursor-pointer hover:bg-[#F7E3B5]/30 transition">
              <ImagePlus className="w-5 h-5 text-[#8E303D]" />
              <span className="text-xs sm:text-sm text-[#420D1C]/80 truncate">
                {photoFile
                  ? photoFile.name
                  : "Cliquez pour joindre une image (JPEG, PNG, WebP — max 10 Mo)"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          {feedback && (
            <div
              className={`p-4 rounded-xl text-sm ${
                feedback.type === "success"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                  : "bg-red-50 border border-red-200 text-red-800"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || isRecording}
            className="w-full py-4 rounded-full bg-[#420D1C] text-[#F7E3B5] font-semibold text-sm tracking-wide hover:bg-[#8E303D] transition shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            ENVOYER MES FÉLICITATIONS
          </button>
        </form>

        {/* Liste des messages approuvés */}
        <div className="space-y-6">
          <div className="flex items-center justify-center gap-2 text-[#420D1C]">
            <MessageSquareHeart className="w-5 h-5 text-[#8E303D]" />
            <h2 className="font-serif-title text-2xl font-bold">
              Vos Mots Doux ({messages.length})
            </h2>
          </div>

          {messages.length === 0 ? (
            <p className="text-center text-sm text-[#420D1C]/70 py-8">
              Soyez les premiers à laisser un message de félicitations aux
              mariés !
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {messages.map((msg) => (
                <article
                  key={msg.id}
                  className="bg-white rounded-3xl p-6 border border-[#EBC1B7] shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-serif-title font-bold text-lg text-[#420D1C]">
                        {msg.author_name}
                      </span>
                      <span className="text-2xl">{msg.emoji || "❤️"}</span>
                    </div>
                    {msg.message && (
                      <p className="text-sm text-[#420D1C]/85 leading-relaxed whitespace-pre-line">
                        {msg.message}
                      </p>
                    )}
                    {msg.audio_url && (
                      <div className="mt-3 p-2.5 rounded-2xl bg-[#FFFBF7] border border-[#EBC1B7]">
                        <audio controls src={msg.audio_url} className="w-full h-10" />
                      </div>
                    )}
                    {msg.photo_url && (
                      <div className="mt-4 rounded-2xl overflow-hidden border border-[#EBC1B7]/60 max-h-64">
                        <img
                          src={msg.photo_url}
                          alt={`Souvenir de ${msg.author_name}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  {msg.couple_reply && (
                    <div className="p-3.5 rounded-2xl bg-[#F7E3B5]/45 border border-[#EBC1B7] text-xs text-[#420D1C]">
                      <span className="font-semibold flex items-center gap-1 text-[#8E303D] mb-1">
                        <Heart className="w-3 h-3 fill-current" />
                        Réponse de {coupleName} :
                      </span>
                      {msg.couple_reply}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
