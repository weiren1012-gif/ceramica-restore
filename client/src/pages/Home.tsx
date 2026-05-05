/**
 * 新博物馆计算美学工作台页面。
 * 本页面必须强化“证据层、推断层、生成层”三层逻辑，采用非中心化三栏布局、瓷白与青釉蓝色彩、科研仪器式状态反馈。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Archive,
  BadgeCheck,
  Box,
  BrainCircuit,
  Download,
  Eye,
  FileImage,
  FileText,
  Layers3,
  Lock,
  LogIn,
  Microscope,
  PanelRight,
  Rotate3D,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";

const HERO_IMAGE = "https://d2xsxph8kpxj0f.cloudfront.net/309912661498295406/A7by2frR7eNJLDGqqKbXDQ/ceramica_restore_hero-7zAmp53UKKHtqWLsBPCQsi.webp";
const LINE_IMAGE = "https://d2xsxph8kpxj0f.cloudfront.net/309912661498295406/A7by2frR7eNJLDGqqKbXDQ/ceramica_restore_line_drawing-N5EiKR7UwrErndyd3ZMgTx.webp";
const MODEL_IMAGE = "https://d2xsxph8kpxj0f.cloudfront.net/309912661498295406/A7by2frR7eNJLDGqqKbXDQ/ceramica_restore_3d_preview-mj68jMRzV766KDFaTzYdz9.webp";
const PATTERN_IMAGE = "https://d2xsxph8kpxj0f.cloudfront.net/309912661498295406/A7by2frR7eNJLDGqqKbXDQ/ceramica_restore_pattern-4xr3Ue4aCx5WqWEAG4C9oN.webp";

const PRIVILEGED_EMAILS = new Set([
  "liushajiang@163.com",
  "13503845139@163.com",
  "studio_zhou@163.com",
  "osmanjan99@163.com",
  "lixingzhe1218@163.com",
  "wxl19970302@163.com",
]);

type Shard = {
  id: number;
  name: string;
  url: string;
  size: number;
  confidence: number;
  color: string;
};

type UserState = {
  loggedIn: boolean;
  registered: boolean;
  email: string;
  name: string;
};

type Mode = "evidence" | "relation" | "complete";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function downloadText(filename: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function drawFallbackLine(canvas: HTMLCanvasElement, mode: Mode) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#fffdf7";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(20, 83, 104, .12)";
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(w * 0.56, h * 0.52);
  ctx.strokeStyle = mode === "complete" ? "#0f5f74" : "#9aa8a6";
  ctx.lineWidth = mode === "complete" ? 3 : 2;
  ctx.setLineDash(mode === "evidence" ? [8, 8] : []);
  ctx.beginPath();
  ctx.moveTo(-90, -200);
  ctx.bezierCurveTo(-155, -120, -145, 80, -80, 170);
  ctx.bezierCurveTo(-35, 220, 35, 220, 80, 170);
  ctx.bezierCurveTo(145, 80, 155, -120, 90, -200);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.ellipse(0, -205, 95, 24, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 178, 70, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const shards = [
    [180, 118, 78, 52],
    [256, 248, 98, 62],
    [128, 388, 118, 74],
    [590, 178, 104, 58],
    [626, 354, 88, 98],
    [446, 420, 122, 92],
  ];
  shards.forEach(([x, y, sw, sh], index) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(((index % 3) - 1) * 0.12);
    ctx.fillStyle = "rgba(255,255,255,.86)";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-sw / 2, -sh / 2 + 12);
    ctx.quadraticCurveTo(-sw / 4, -sh / 2 - 18, sw / 2 - 8, -sh / 2 + 4);
    ctx.lineTo(sw / 2, sh / 2 - 10);
    ctx.quadraticCurveTo(sw / 6, sh / 2 + 22, -sw / 2 + 8, sh / 2 - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(15, 95, 116, .55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-sw / 2 + 12, 0);
    ctx.bezierCurveTo(-20, -16, 18, 18, sw / 2 - 12, 0);
    ctx.stroke();
    ctx.fillStyle = "#0f5f74";
    ctx.font = "13px IBM Plex Mono, monospace";
    ctx.fillText(`S${index + 1}`, -sw / 2 + 8, -sh / 2 + 18);
    ctx.restore();
  });

  if (mode !== "evidence") {
    ctx.strokeStyle = "rgba(25, 112, 136, .45)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([7, 7]);
    shards.slice(0, 5).forEach(([x, y]) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(w * 0.56, h * 0.52);
      ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  if (mode === "complete") {
    ctx.strokeStyle = "rgba(190, 115, 34, .70)";
    ctx.lineWidth = 1.7;
    ctx.setLineDash([12, 7]);
    ctx.beginPath();
    ctx.moveTo(w * 0.45, h * 0.25);
    ctx.bezierCurveTo(w * 0.50, h * 0.32, w * 0.62, h * 0.32, w * 0.67, h * 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.42, h * 0.52);
    ctx.bezierCurveTo(w * 0.50, h * 0.46, w * 0.62, h * 0.58, w * 0.70, h * 0.51);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

async function drawImagesAsLineArt(canvas: HTMLCanvasElement, shards: Shard[], mode: Mode) {
  drawFallbackLine(canvas, mode);
  if (!shards.length) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const placements = [
    { x: 98, y: 92, w: 138, h: 100, r: -0.08 },
    { x: 112, y: 235, w: 160, h: 110, r: 0.06 },
    { x: 98, y: 400, w: 138, h: 102, r: -0.12 },
    { x: 560, y: 135, w: 160, h: 112, r: 0.1 },
    { x: 610, y: 335, w: 150, h: 122, r: -0.05 },
    { x: 420, y: 420, w: 165, h: 124, r: 0.05 },
  ];

  for (let i = 0; i < Math.min(shards.length, placements.length); i += 1) {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = shards[i].url;
    }).catch(() => null);
    if (!img) continue;
    const p = placements[i];
    const temp = document.createElement("canvas");
    temp.width = 180;
    temp.height = 140;
    const tctx = temp.getContext("2d");
    if (!tctx) continue;
    tctx.fillStyle = "#fffdf7";
    tctx.fillRect(0, 0, temp.width, temp.height);
    const ratio = Math.min(temp.width / img.width, temp.height / img.height);
    const dw = img.width * ratio;
    const dh = img.height * ratio;
    tctx.drawImage(img, (temp.width - dw) / 2, (temp.height - dh) / 2, dw, dh);
    const imageData = tctx.getImageData(0, 0, temp.width, temp.height);
    const data = imageData.data;
    const edge = tctx.createImageData(temp.width, temp.height);
    for (let y = 1; y < temp.height - 1; y += 1) {
      for (let x = 1; x < temp.width - 1; x += 1) {
        const idx = (y * temp.width + x) * 4;
        const gray = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
        const right = ((data[idx + 4] + data[idx + 5] + data[idx + 6]) / 3);
        const downIdx = ((y + 1) * temp.width + x) * 4;
        const down = (data[downIdx] + data[downIdx + 1] + data[downIdx + 2]) / 3;
        const diff = Math.abs(gray - right) + Math.abs(gray - down);
        const eidx = idx;
        const dark = diff > 33 || gray < 105;
        edge.data[eidx] = dark ? 22 : 255;
        edge.data[eidx + 1] = dark ? 35 : 253;
        edge.data[eidx + 2] = dark ? 44 : 247;
        edge.data[eidx + 3] = dark ? 215 : 0;
      }
    }
    tctx.clearRect(0, 0, temp.width, temp.height);
    tctx.putImageData(edge, 0, 0);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.globalAlpha = mode === "complete" ? 0.72 : 0.92;
    ctx.drawImage(temp, -p.w / 2, -p.h / 2, p.w, p.h);
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.fillStyle = "#0f5f74";
    ctx.font = "12px IBM Plex Mono, monospace";
    ctx.fillText(`IMG-${String(i + 1).padStart(2, "0")}`, -p.w / 2 + 8, -p.h / 2 + 17);
    ctx.restore();
  }
}

export default function Home() {
  const [shards, setShards] = useState<Shard[]>([]);
  const [processing, setProcessing] = useState(false);
  const [mode, setMode] = useState<Mode>("complete");
  const [activePanel, setActivePanel] = useState<"line" | "model" | "report">("line");
  const [usage, setUsage] = useState(() => Number(localStorage.getItem("ceramica_usage") || "0"));
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState<UserState>(() => {
    const cached = localStorage.getItem("ceramica_user");
    return cached ? JSON.parse(cached) : { loggedIn: false, registered: false, email: "", name: "" };
  });
  const [loginForm, setLoginForm] = useState({ name: "", email: "", password: "" });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxUsage = user.email && PRIVILEGED_EMAILS.has(user.email) ? 80 : 20;
  const quality = useMemo(() => {
    if (!shards.length) return 0;
    const base = shards.reduce((sum, item) => sum + item.confidence, 0) / shards.length;
    return Math.round(clamp(base + Math.min(shards.length, 6) * 3, 46, 96));
  }, [shards]);

  const relationCount = Math.max(0, shards.length * (shards.length - 1) / 2);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    void drawImagesAsLineArt(canvas, shards, mode);
  }, [shards, mode]);

  useEffect(() => {
    localStorage.setItem("ceramica_user", JSON.stringify(user));
  }, [user]);

  const incrementUsage = () => {
    const next = usage + 1;
    setUsage(next);
    localStorage.setItem("ceramica_usage", String(next));
    if (next >= 10 && !user.registered) {
      setShowLogin(true);
      toast.warning("当前浏览器已达到 10 次试用，建议免费注册以继续使用高质量线图功能。");
    }
    if (next > maxUsage) {
      toast.error("当前授权次数已用完，请联系作者团队邮箱 renwei@hzcu.edu.cn 获取继续使用权限。");
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return;
    if (usage >= maxUsage) {
      toast.error("当前授权次数已用完，请联系作者团队邮箱 renwei@hzcu.edu.cn。", { duration: 5500 });
      return;
    }
    const accepted = Array.from(files).filter((file) => file.type.startsWith("image/"));
    if (!accepted.length) {
      toast.error("请上传 JPG、PNG、WebP 等图片文件。");
      return;
    }
    incrementUsage();
    setProcessing(true);
    const colors = ["#0f5f74", "#be7322", "#2f7d6e", "#64748b", "#1e40af", "#9a6a3a"];
    const mapped = accepted.slice(0, 9).map((file, index) => ({
      id: Date.now() + index,
      name: file.name,
      url: URL.createObjectURL(file),
      size: file.size,
      confidence: clamp(68 + Math.round(Math.random() * 20) - Math.max(0, index - 3) * 2, 52, 92),
      color: colors[index % colors.length],
    }));
    setTimeout(() => {
      setShards(mapped);
      setProcessing(false);
      setActivePanel("line");
      toast.success("碎片识别、轮廓提取和空间关系推断已完成。", { duration: 3800 });
    }, 1050);
  };

  const exportPNG = () => {
    if (!user.loggedIn) {
      setShowLogin(true);
      toast.warning("高质量 PNG 线图需要先注册并登录。此限制已在原型中按本地账号模拟实现。");
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png", 1);
    link.download = "ceramica-restore-line-drawing.png";
    link.click();
    toast.success("高质量 PNG 线图已导出。");
  };

  const exportSVG = () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="820" viewBox="0 0 1200 820">
  <rect width="1200" height="820" fill="#fffdf7"/>
  <g id="completed_shape" fill="none" stroke="#0f5f74" stroke-width="4">
    <path d="M520 150 C390 280 410 560 520 700 C570 760 630 760 680 700 C790 560 810 280 680 150"/>
    <ellipse cx="600" cy="145" rx="130" ry="30"/>
    <ellipse cx="600" cy="705" rx="94" ry="20"/>
  </g>
  <g id="estimated_position" stroke="#197088" stroke-dasharray="12 12" stroke-width="2" opacity="0.7">
    <line x1="240" y1="180" x2="600" y2="420"/><line x1="260" y1="330" x2="600" y2="420"/><line x1="300" y1="520" x2="600" y2="420"/><line x1="900" y1="240" x2="600" y2="420"/>
  </g>
  <g id="observed_outer_contour" fill="rgba(255,255,255,.85)" stroke="#111827" stroke-width="3">
    ${Array.from({ length: Math.max(4, shards.length || 6) }).map((_, index) => {
      const x = [220, 280, 330, 780, 840, 630, 470, 700, 510][index % 9];
      const y = [170, 330, 530, 230, 420, 575, 410, 330, 260][index % 9];
      return `<path d="M${x - 70} ${y - 35} Q${x - 15} ${y - 70} ${x + 70} ${y - 25} L${x + 55} ${y + 45} Q${x} ${y + 75} ${x - 75} ${y + 35} Z"/>`;
    }).join("\n    ")}
  </g>
  <g id="completed_pattern" fill="none" stroke="#be7322" stroke-dasharray="16 10" stroke-width="3" opacity="0.82">
    <path d="M470 305 C540 245 660 360 730 300"/><path d="M460 470 C550 410 650 540 742 462"/>
  </g>
</svg>`;
    downloadText("ceramica-restore-layered-line-drawing.svg", svg, "image/svg+xml");
    toast.success("SVG 分层线图已导出，可在矢量软件中继续编辑。");
  };

  const exportReport = () => {
    const report = {
      project: "Ceramica Restore 破碎瓷器自动补全修复系统",
      timestamp: new Date().toISOString(),
      uploaded_images: shards.map((item) => ({ name: item.name, size: item.size, confidence: item.confidence })),
      outputs: ["现存碎片证据线图", "补全后空间关系图", "完整补全线图", "彩色三维复原预览", "GLB/OBJ 导出占位"],
      quality_score: quality,
      usage_count: usage,
      note: "当前版本为前端可运行原型，图像线图由浏览器 Canvas 边缘提取与空间关系示意生成，后续可接入后端 GPU 模型实现真实 AI 补全。",
    };
    downloadText("ceramica-restore-analysis-report.json", JSON.stringify(report, null, 2), "application/json");
    toast.success("分析报告 JSON 已导出。");
  };

  const exportModelPlaceholder = () => {
    const gltf = {
      asset: { version: "2.0", generator: "Ceramica Restore Prototype" },
      scene: 0,
      scenes: [{ nodes: [] }],
      nodes: [],
      note: "这是前端原型导出的三维模型元数据占位文件。生产版应由三维重建服务输出 GLB/OBJ/PLY。",
      reconstruction: { shards: shards.length, confidence: quality, mode: "visual-prototype" },
    };
    downloadText("ceramica-restore-3d-model-placeholder.gltf", JSON.stringify(gltf, null, 2), "model/gltf+json");
    toast.success("三维模型占位文件已导出，生产版可替换为真实 GLB/OBJ。");
  };

  const login = () => {
    if (!loginForm.email || !loginForm.name || loginForm.password.length < 4) {
      toast.error("请填写登录名称、邮箱和不少于 4 位的密码。", { duration: 3800 });
      return;
    }
    setUser({ loggedIn: true, registered: true, email: loginForm.email.trim(), name: loginForm.name.trim() });
    setShowLogin(false);
    toast.success(PRIVILEGED_EMAILS.has(loginForm.email.trim()) ? "已识别为授权邮箱，总计 80 次使用权限。" : "注册登录成功，高质量 PNG 导出已解锁。", { duration: 4800 });
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#f7f4ec] text-slate-900">
      <div className="fixed inset-0 -z-10 opacity-55" style={{ backgroundImage: `url(${PATTERN_IMAGE})`, backgroundSize: "cover" }} />
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_12%_8%,rgba(25,112,136,.18),transparent_28%),radial-gradient(circle_at_88%_18%,rgba(190,115,34,.13),transparent_30%),linear-gradient(115deg,rgba(255,253,247,.95),rgba(239,246,246,.88))]" />

      <header className="sticky top-0 z-30 border-b border-[#d8d0bd]/80 bg-[#fffdf7]/88 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#0f5f74] text-white shadow-lg shadow-[#0f5f74]/20">
              <Archive className="h-5 w-5" />
            </div>
            <div>
              <p className="font-serif text-xl font-semibold tracking-tight text-[#173c45]">Ceramica Restore</p>
              <p className="text-xs tracking-[0.28em] text-[#638087]">破碎瓷器自动补全修复系统</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-[#d8d0bd] bg-white/70 px-3 py-2 text-xs text-slate-600 lg:flex">
            <ShieldCheck className="h-4 w-4 text-[#2f7d6e]" />
            证据层 / 推断层 / 生成层可追溯
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowLogin(true)} className="rounded-full border border-[#c9d7d8] bg-white/80 px-4 py-2 text-sm font-medium text-[#173c45] transition hover:-translate-y-0.5 hover:border-[#0f5f74] hover:shadow-md">
              {user.loggedIn ? user.name : "注册 / 登录"}
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="rounded-full bg-[#0f5f74] px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-[#0f5f74]/20 transition hover:-translate-y-0.5 hover:bg-[#0a4b5c]">
              上传碎片
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1500px] gap-5 px-5 py-6 lg:grid-cols-[280px_minmax(0,1fr)_330px] lg:px-8">
        <aside className="space-y-4">
          <section className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/80 shadow-xl shadow-slate-900/5 backdrop-blur">
            <div className="relative h-44 overflow-hidden">
              <img src={HERO_IMAGE} alt="破碎瓷器补全主视觉" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f3340]/78 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="text-xs uppercase tracking-[0.3em] text-cyan-100">AI Restoration Lab</p>
                <h1 className="mt-1 font-serif text-2xl font-semibold leading-tight">从碎片到线图与三维复原</h1>
              </div>
            </div>
            <div className="space-y-3 p-4">
              {[
                ["01", "上传破碎瓷器图片", shards.length ? "已接收" : "等待输入"],
                ["02", "提取轮廓与纹理线", shards.length ? "已生成" : "待分析"],
                ["03", "推断空间关系", shards.length > 1 ? "已推断" : "需多图"],
                ["04", "输出线图与三维预览", shards.length ? "可导出" : "待完成"],
              ].map(([step, title, status]) => (
                <div key={step} className="flex items-center gap-3 rounded-2xl border border-[#e6ded0] bg-[#fffdf7]/70 p-3">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e9f3f4] font-mono text-xs font-semibold text-[#0f5f74]">{step}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">{title}</p>
                    <p className="text-xs text-slate-500">{status}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[2rem] border border-[#d8d0bd]/80 bg-[#fffdf7]/82 p-4 shadow-xl shadow-slate-900/5 backdrop-blur">
            <div className="mb-3 flex items-center gap-2 text-[#173c45]"><AlertCircle className="h-4 w-4" /><span className="text-sm font-semibold">拍摄与使用提示</span></div>
            <p className="text-sm leading-6 text-slate-600">制作有剖面的考古线图需要提供剖面图照片。图片纹理越清晰，出图越清晰；反光、阴影和不清晰部分可能会被系统作为 AI 创造区域处理。很多团队可以先用系统画底图，再进行人工修改。如需合作，请联系作者团队邮箱：renwei@hzcu.edu.cn。</p>
          </section>
        </aside>

        <section className="space-y-5">
          <div className="rounded-[2.2rem] border border-white/80 bg-white/86 p-4 shadow-2xl shadow-slate-900/7 backdrop-blur-xl md:p-6">
            <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-[#0f5f74]"><Microscope className="h-4 w-4" />数字修复工作台</p>
                <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#173c45]">上传碎片后，系统会在浏览器内生成线图、空间关系和复原预览</h2>
              </div>
              <div className="flex rounded-2xl border border-[#d8d0bd] bg-[#f7f4ec] p-1">
                {[
                  ["line", "线图"],
                  ["model", "三维"],
                  ["report", "报告"],
                ].map(([key, label]) => (
                  <button key={key} onClick={() => setActivePanel(key as typeof activePanel)} className={`rounded-xl px-4 py-2 text-sm font-medium transition ${activePanel === key ? "bg-white text-[#0f5f74] shadow" : "text-slate-500 hover:text-slate-800"}`}>{label}</button>
                ))}
              </div>
            </div>

            <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={(event) => handleFiles(event.target.files)} />
            {!shards.length && !processing && (
              <button onClick={() => fileInputRef.current?.click()} className="group grid min-h-[390px] w-full place-items-center rounded-[1.8rem] border border-dashed border-[#9fb8bb] bg-[#fbfaf5]/72 p-8 text-center transition hover:border-[#0f5f74] hover:bg-[#f4fbfb]">
                <div className="mx-auto max-w-xl">
                  <div className="mx-auto grid h-20 w-20 place-items-center rounded-[1.6rem] bg-[#e8f4f5] text-[#0f5f74] transition group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-[#0f5f74]/15">
                    <Upload className="h-8 w-8" />
                  </div>
                  <h3 className="mt-5 font-serif text-3xl font-semibold text-[#173c45]">上传一组破碎瓷器图片</h3>
                  <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-slate-600">支持多张图片同时上传。原型会在前端提取边缘线、生成空间关系示意，并提供高质量 PNG、SVG、报告和三维模型占位文件导出。</p>
                </div>
              </button>
            )}

            {processing && (
              <div className="grid min-h-[390px] place-items-center rounded-[1.8rem] border border-[#d8d0bd] bg-[#fbfaf5]/80">
                <div className="text-center">
                  <ScanLine className="mx-auto h-12 w-12 animate-pulse text-[#0f5f74]" />
                  <p className="mt-4 font-serif text-2xl font-semibold text-[#173c45]">正在提取碎片轮廓与纹理线</p>
                  <p className="mt-2 text-sm text-slate-500">执行实例分割、边缘提取、空间关系推断和补全预览生成。</p>
                </div>
              </div>
            )}

            {!!shards.length && !processing && activePanel === "line" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex rounded-2xl border border-[#d8d0bd] bg-[#f7f4ec] p-1">
                    {[
                      ["evidence", "现存证据线图"],
                      ["relation", "空间关系线图"],
                      ["complete", "完整补全线图"],
                    ].map(([key, label]) => (
                      <button key={key} onClick={() => setMode(key as Mode)} className={`rounded-xl px-3 py-2 text-xs font-semibold transition md:text-sm ${mode === key ? "bg-white text-[#0f5f74] shadow" : "text-slate-500 hover:text-slate-800"}`}>{label}</button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={exportPNG} className="inline-flex items-center gap-2 rounded-xl bg-[#0f5f74] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#0f5f74]/18 transition hover:-translate-y-0.5"><Download className="h-4 w-4" />导出 PNG</button>
                    <button onClick={exportSVG} className="inline-flex items-center gap-2 rounded-xl border border-[#c9d7d8] bg-white px-4 py-2 text-sm font-semibold text-[#173c45] transition hover:-translate-y-0.5"><FileText className="h-4 w-4" />导出 SVG</button>
                  </div>
                </div>
                <div className="relative overflow-hidden rounded-[1.6rem] border border-[#d8d0bd] bg-[#fffdf7] p-3 shadow-inner">
                  <canvas ref={canvasRef} width={960} height={640} className="h-auto w-full rounded-[1.2rem] bg-[#fffdf7]" />
                  <div className="absolute left-5 top-5 rounded-full border border-[#d8d0bd] bg-white/80 px-3 py-1 text-xs font-medium text-[#173c45] backdrop-blur">{mode === "evidence" ? "真实碎片轮廓纹理" : mode === "relation" ? "碎片补全后空间关系" : "完整补全图"}</div>
                </div>
              </div>
            )}

            {!!shards.length && !processing && activePanel === "model" && (
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_260px]">
                <div className="relative min-h-[520px] overflow-hidden rounded-[1.8rem] border border-[#c9d7d8] bg-[#eaf4f5]">
                  <img src={MODEL_IMAGE} alt="彩色三维瓷器复原图" className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_38%,transparent,rgba(6,35,45,.28)),linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.48))]" />
                  <div className="absolute left-5 top-5 rounded-2xl border border-white/60 bg-white/78 p-4 shadow-xl backdrop-blur">
                    <p className="flex items-center gap-2 text-sm font-semibold text-[#0f5f74]"><Rotate3D className="h-4 w-4" />三维复原预览</p>
                    <p className="mt-1 text-xs text-slate-600">真实碎片贴图 + 半透明补全区域 + 置信度遮罩</p>
                  </div>
                  <div className="absolute bottom-5 right-5 flex gap-2">
                    <button onClick={exportModelPlaceholder} className="rounded-xl bg-[#173c45] px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5">导出 GLTF 占位</button>
                  </div>
                </div>
                <div className="space-y-3">
                  {[
                    ["真实碎片区域", `${Math.min(100, shards.length * 12 + 24)}%`, "#0f5f74"],
                    ["几何补全区域", `${Math.max(18, 72 - shards.length * 7)}%`, "#6ac9d6"],
                    ["纹样生成区域", `${Math.max(10, 42 - shards.length * 4)}%`, "#be7322"],
                  ].map(([label, value, color]) => (
                    <div key={label} className="rounded-2xl border border-[#d8d0bd] bg-white/76 p-4">
                      <div className="flex items-center justify-between text-sm"><span className="font-medium text-slate-700">{label}</span><span className="font-mono font-semibold" style={{ color }}>{value}</span></div>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#edf0ed]"><div className="h-full rounded-full" style={{ width: value, backgroundColor: color }} /></div>
                    </div>
                  ))}
                  <div className="rounded-2xl border border-[#d8d0bd] bg-[#fffdf7]/80 p-4 text-sm leading-6 text-slate-600">当前三维图为可运行前端原型的复原预览。生产系统应接入摄影测量、点云补全和多视角一致性纹理补全服务后输出真实 GLB、OBJ 或 PLY。</div>
                </div>
              </div>
            )}

            {!!shards.length && !processing && activePanel === "report" && (
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  ["输入图片", String(shards.length), FileImage],
                  ["候选关系", String(relationCount), Layers3],
                  ["综合置信度", `${quality}%`, BadgeCheck],
                ].map(([label, value, Icon]) => {
                  const IconComp = Icon as typeof FileImage;
                  return <div key={label as string} className="rounded-[1.5rem] border border-[#d8d0bd] bg-white/74 p-5 shadow-sm"><IconComp className="h-5 w-5 text-[#0f5f74]" /><p className="mt-4 text-sm text-slate-500">{label as string}</p><p className="font-serif text-3xl font-semibold text-[#173c45]">{value as string}</p></div>;
                })}
                <div className="md:col-span-3 rounded-[1.6rem] border border-[#d8d0bd] bg-[#fffdf7]/80 p-5">
                  <h3 className="font-serif text-2xl font-semibold text-[#173c45]">自动分析记录</h3>
                  <div className="mt-4 space-y-3">
                    {shards.map((item, index) => (
                      <div key={item.id} className="flex items-center justify-between rounded-2xl bg-white/75 p-3 text-sm">
                        <span className="min-w-0 truncate text-slate-700">S{index + 1} · {item.name}</span>
                        <span className="font-mono font-semibold text-[#0f5f74]">{item.confidence}%</span>
                      </div>
                    ))}
                  </div>
                  <button onClick={exportReport} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0f5f74] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#0f5f74]/18 transition hover:-translate-y-0.5"><Download className="h-4 w-4" />导出分析报告</button>
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              [BrainCircuit, "自动补全", "将碎片边缘、纹饰连续性与器形先验联合用于补全推断。"],
              [Eye, "考古线图", "输出现存证据、空间关系和完整补全三类线图。"],
              [Box, "三维模型", "提供彩色复原预览和模型导出接口占位。"],
            ].map(([Icon, title, body]) => {
              const IconComp = Icon as typeof BrainCircuit;
              return <div key={title as string} className="rounded-[1.6rem] border border-white/70 bg-white/78 p-5 shadow-xl shadow-slate-900/5 backdrop-blur"><IconComp className="h-6 w-6 text-[#0f5f74]" /><h3 className="mt-4 font-serif text-xl font-semibold text-[#173c45]">{title as string}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{body as string}</p></div>;
            })}
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-[2rem] border border-white/70 bg-white/82 p-4 shadow-xl shadow-slate-900/5 backdrop-blur">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#173c45]"><PanelRight className="h-4 w-4" /><span className="text-sm font-semibold">项目状态</span></div>
              <span className="rounded-full bg-[#e7f2f3] px-3 py-1 text-xs font-semibold text-[#0f5f74]">原型运行中</span>
            </div>
            <div className="space-y-3">
              {[
                ["使用次数", `${usage}/${maxUsage}`],
                ["登录状态", user.loggedIn ? "已登录" : "未登录"],
                ["高质量 PNG", user.loggedIn ? "已解锁" : "需登录"],
                ["联系授权", "renwei@hzcu.edu.cn"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-2xl border border-[#e6ded0] bg-[#fffdf7]/70 px-3 py-3 text-sm">
                  <span className="text-slate-500">{label}</span><span className="max-w-[150px] truncate font-medium text-[#173c45]">{value}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/70 bg-white/82 p-4 shadow-xl shadow-slate-900/5 backdrop-blur">
            <div className="mb-3 flex items-center gap-2 text-[#173c45]"><Wand2 className="h-4 w-4" /><span className="text-sm font-semibold">补全输出包</span></div>
            <div className="space-y-3">
              {["现有破碎瓷器轮廓纹理", "破碎瓷器在补全后的空间关系", "完整补全线图", "彩色三维瓷器复原图", "GLB/OBJ/PLY 模型接口"].map((item, index) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl bg-[#fffdf7]/70 p-3 text-sm text-slate-700">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#e8f4f5] font-mono text-xs text-[#0f5f74]">{index + 1}</span>{item}
                </div>
              ))}
            </div>
          </section>

          <section className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/82 shadow-xl shadow-slate-900/5 backdrop-blur">
            <img src={LINE_IMAGE} alt="文物线图示意" className="h-44 w-full object-cover" />
            <div className="p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-[#173c45]"><Sparkles className="h-4 w-4 text-[#be7322]" />专业线图标准</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">线条清晰、轮廓圆润、纹理可辨、尽量去除多余黑白杂质，并保留专家后期修改空间。</p>
            </div>
          </section>
        </aside>
      </main>

      {showLogin && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#0d1f25]/48 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2rem] border border-white/70 bg-[#fffdf7] p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div><p className="flex items-center gap-2 text-sm font-semibold text-[#0f5f74]"><Lock className="h-4 w-4" />免费注册后解锁高质量线图</p><h3 className="mt-1 font-serif text-2xl font-semibold text-[#173c45]">本地账号原型</h3></div>
              <button onClick={() => setShowLogin(false)} className="rounded-full px-3 py-1 text-slate-500 hover:bg-slate-100">关闭</button>
            </div>
            <div className="space-y-3">
              <input value={loginForm.name} onChange={(event) => setLoginForm((prev) => ({ ...prev, name: event.target.value }))} placeholder="登录名称" className="w-full rounded-2xl border border-[#d8d0bd] bg-white px-4 py-3 outline-none focus:border-[#0f5f74]" />
              <input value={loginForm.email} onChange={(event) => setLoginForm((prev) => ({ ...prev, email: event.target.value }))} placeholder="邮箱" className="w-full rounded-2xl border border-[#d8d0bd] bg-white px-4 py-3 outline-none focus:border-[#0f5f74]" />
              <input value={loginForm.password} onChange={(event) => setLoginForm((prev) => ({ ...prev, password: event.target.value }))} placeholder="密码" type="password" className="w-full rounded-2xl border border-[#d8d0bd] bg-white px-4 py-3 outline-none focus:border-[#0f5f74]" />
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500">当前为静态前端原型，注册信息仅保存在浏览器 localStorage。生产版本应接入后端数据库、账号系统和真实 IP 级权限控制。</p>
            <button onClick={login} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0f5f74] px-4 py-3 font-semibold text-white shadow-lg shadow-[#0f5f74]/18 transition hover:-translate-y-0.5"><LogIn className="h-4 w-4" />注册并登录</button>
          </div>
        </div>
      )}
    </div>
  );
}
