import {
  CheckCheck,
  Download,
  Link2,
  MoreHorizontal,
  Play,
  Send,
  Share2,
} from "lucide-react";

function VideoArtwork() {
  return (
    <svg
      viewBox="0 0 300 160"
      fill="none"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover"
    >
      <rect width="300" height="160" fill="#e7cba5" />
      <circle cx="215" cy="48" r="25" fill="#e09860" />
      <path d="M0 110L70 58L159 137L237 85L300 124V160H0Z" fill="#799382" />
      <path d="M0 144L98 98L166 147L249 121L300 146V160H0Z" fill="#355e4d" />
      <path d="M132 160L174 136L207 143L186 160" fill="#b5c6a2" />
    </svg>
  );
}

export function WhatsAppDemo() {
  return (
    <figure className="relative mx-auto w-full max-w-[420px] pb-5">
      <div
        aria-hidden="true"
        className="absolute inset-x-2 inset-y-2 rotate-[-3deg] rounded-[2rem] bg-[#e1e9d6] sm:-inset-x-5 sm:rotate-[-4deg]"
      />
      <div className="relative overflow-hidden rounded-[1.6rem] border border-[#d4ded1] bg-[#f2efe5] shadow-[0_22px_60px_rgba(31,58,40,0.13)]">
        <div className="flex items-center gap-3 border-b border-[#dce2d6] bg-[#fbfcf8] px-5 py-4">
          <span className="flex size-10 items-center justify-center rounded-full bg-[#173b30] text-white">
            <Download size={18} />
          </span>
          <div>
            <p className="text-sm font-bold">Video Bot</p>
            <p className="mt-0.5 text-[11px] text-[#728174]">WhatsApp chat</p>
          </div>
          <MoreHorizontal
            size={20}
            className="ml-auto text-[#7b8a7c]"
            aria-hidden="true"
          />
        </div>
        <div className="flex flex-col gap-4 px-4 py-6 sm:px-5">
          <span className="self-center rounded-md bg-[#e7e7de] px-2.5 py-1 text-[9px] font-semibold text-[#748274]">
            TODAY
          </span>
          <div className="max-w-[88%] self-end rounded-xl rounded-tr-sm bg-[#d9edc7] px-3.5 py-2.5 text-[13px] shadow-sm">
            <span className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-[#4e7451]">
              <Link2 size={11} />
              You
            </span>
            <p className="break-all">instagram.com/reel/your-video</p>
            <span className="mt-1 flex items-center justify-end gap-1 text-[9px] text-[#65866b]">
              10:42 <CheckCheck size={12} />
            </span>
          </div>
          <div className="self-start rounded-xl rounded-tl-sm bg-white px-3.5 py-2.5 text-[13px] shadow-sm">
            Downloading...
          </div>
          <div className="w-[78%] max-w-[255px] self-start overflow-hidden rounded-xl rounded-tl-sm bg-white p-1 shadow-sm">
            <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-lg">
              <VideoArtwork />
              <span className="relative flex size-11 items-center justify-center rounded-full bg-white/90 text-[#274c3c]">
                <Play size={18} fill="currentColor" />
              </span>
              <span className="absolute bottom-2 left-2 rounded bg-black/35 px-1.5 py-0.5 text-[9px] text-white">
                0:24
              </span>
            </div>
            <div className="flex items-center gap-2 px-2.5 py-2.5 text-[12px] font-semibold">
              <Download size={14} />
              video.mp4{" "}
              <span className="ml-auto text-[9px] font-normal text-[#7d8a7e]">
                10:43
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-[#fbfcf8] px-4 py-3">
          <span className="flex-1 rounded-full border border-[#edf0e8] bg-white px-4 py-2.5 text-[11px] text-[#88958a]">
            Message
          </span>
          <Send size={17} className="text-[#3f7852]" aria-hidden="true" />
        </div>
      </div>
      <figcaption className="absolute -bottom-1 right-0 flex items-center gap-2 rounded-full border border-[#d6dfca] bg-[#f7f9ed] px-4 py-2.5 text-xs font-semibold shadow-sm sm:-right-4">
        <span className="size-1.5 rounded-full bg-[#4e9360]" />
        An MP4, right in the chat.
      </figcaption>
    </figure>
  );
}

export function DownloadWalkthrough() {
  return (
    <div className="mt-10 grid gap-9 rounded-3xl border border-[#dce3d4] bg-white p-6 shadow-[0_12px_35px_rgba(39,61,35,0.04)] sm:p-8 md:grid-cols-3 md:gap-7">
      <div>
        <div className="flex h-32 items-center justify-center rounded-xl bg-[#f4f1e9]">
          <div className="w-[85%] max-w-56 rounded-xl border border-[#e0ddd2] bg-white p-3 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="size-5 rounded-full bg-[#dce6d4]" />
              <span className="text-[10px] font-semibold">
                The video you want to keep
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg bg-[#f5f6f0] px-3 py-2 text-[11px] font-semibold">
              <Share2 size={13} />
              Copy link
              <Link2 size={13} />
            </div>
          </div>
        </div>
        <h3 className="mt-5 flex items-center gap-2 text-base font-bold">
          <span className="text-xs text-[#8b9b82]">01</span>Copy the video's
          link
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#647865]">
          Use Share on a public Instagram, TikTok or YouTube post.
        </p>
      </div>
      <div>
        <div className="flex h-32 items-center justify-center rounded-xl bg-[#eef3e7] px-5">
          <div className="w-full max-w-56 rounded-xl rounded-tr-sm bg-[#d9edc7] px-3 py-3 shadow-sm">
            <p className="text-[10px] font-bold text-[#4e7451]">To Video Bot</p>
            <p className="mt-1 truncate text-[11px]">
              instagram.com/reel/your-video
            </p>
            <CheckCheck size={13} className="ml-auto mt-1 text-[#52895b]" />
          </div>
        </div>
        <h3 className="mt-5 flex items-center gap-2 text-base font-bold">
          <span className="text-xs text-[#8b9b82]">02</span>Paste it into
          WhatsApp
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#647865]">
          Send the link in your conversation with Video Bot.
        </p>
      </div>
      <div>
        <div className="flex h-32 items-center justify-center rounded-xl bg-[#e7eee1] px-5">
          <div className="flex w-full max-w-56 items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#173b30] text-white">
              <Download size={18} />
            </span>
            <div>
              <p className="text-xs font-bold">video.mp4</p>
              <p className="mt-1 text-[10px] text-[#778875]">
                Ready in the chat
              </p>
            </div>
          </div>
        </div>
        <h3 className="mt-5 flex items-center gap-2 text-base font-bold">
          <span className="text-xs text-[#8b9b82]">03</span>Keep the MP4
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#647865]">
          A supported video comes back as a file you can save.
        </p>
      </div>
    </div>
  );
}
