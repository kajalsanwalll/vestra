"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import {
  LayoutDashboard,
  Shirt,
  Sparkles,
  BookHeart,
  Settings,
  Search,
  Bell,
  Plus,
  Upload,
  Menu,
  X,
  ArrowUpRight,
  Trash2,
  ImagePlus,
  Layers3,
  Footprints,
  ShoppingBag,
  ShirtIcon,
  Heart,
  FolderHeart,
} from "lucide-react";
import { useEffect, useRef, useState, type DragEvent } from "react";
import OverviewContent from "@/components/dashboard/overview-content";

const categories = [
  { name: "All pieces", icon: Layers3 },
  { name: "Tops", icon: Shirt },
  { name: "Bottoms", icon: ShirtIcon },
  { name: "Dresses", icon: Heart },
  { name: "Outerwear", icon: FolderHeart },
  { name: "Shoes", icon: Footprints },
  { name: "Bags", icon: ShoppingBag },
  { name: "Accessories", icon: Sparkles },
];

const navigation = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My wardrobe", href: "/dashboard/wardrobe", icon: Shirt },
  { label: "AI stylist", href: "/dashboard/stylist", icon: Sparkles },
  { label: "My lookbook", href: "/dashboard/lookbook", icon: BookHeart },
];

type WardrobeItem = {
  id: string;
  name: string;
  category: string;
  image: string;
};

const categoryFromDb: Record<string, string> = {
  TOPS: "Tops",
  BOTTOMS: "Bottoms",
  DRESSES: "Dresses",
  OUTERWEAR: "Outerwear",
  SHOES: "Shoes",
  BAGS: "Bags",
  ACCESSORIES: "Accessories",
};

export default function DashboardShell({
  view = "wardrobe",
}: {
  view?: "overview" | "wardrobe";
}) {
  const [activeCategory, setActiveCategory] = useState("All pieces");
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [search, setSearch] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const [uploadProgress, setUploadProgress] = useState({
    current: 0,
    total: 0,
    successful: 0,
    failed: 0,
  });

  const [uploadFailures, setUploadFailures] = useState<string[]>([]);
  const [showUploadSummary, setShowUploadSummary] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch the user's saved wardrobe.
  useEffect(() => {
    async function loadWardrobe() {
      try {
        const response = await fetch("/api/wardrobe");

        if (!response.ok) {
          throw new Error("Could not load wardrobe.");
        }

        const data = await response.json();

        setItems(
          (data.items ?? []).map(
            (item: {
              id: string;
              name: string;
              category: string;
              imageUrl: string;
            }) => ({
              id: item.id,
              name: item.name,
              category: categoryFromDb[item.category] ?? item.category,
              image: item.imageUrl,
            })
          )
        );
      } catch (error) {
        console.error("Load wardrobe error:", error);
        setUploadError("Could not load your saved wardrobe.");
      }
    }

    loadWardrobe();
  }, []);

  // Upload images to Cloudinary and save their details in Neon.
  async function addFiles(files: FileList | File[]) {
    setUploadError("");
    setUploadFailures([]);
    setShowUploadSummary(false);

    const selectedFiles = Array.from(files);

    if (selectedFiles.length === 0) return;

    const validFiles: File[] = [];
    const initialFailures: string[] = [];

    // Validate each file individually.
    for (const file of selectedFiles) {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      ) {
        initialFailures.push(`${file.name} — unsupported file type`);
        continue;
      }

      if (file.size > 10 * 1024 * 1024) {
        initialFailures.push(`${file.name} — larger than 10 MB`);
        continue;
      }

      validFiles.push(file);
    }

    if (items.length + validFiles.length > 30) {
      setUploadError(
        `You can add ${Math.max(
          0,
          30 - items.length
        )} more images. Your demo wardrobe is limited to 30 pieces.`
      );
      return;
    }

    if (validFiles.length === 0) {
      setUploadFailures(initialFailures);
      setUploadProgress({
        current: 0,
        total: selectedFiles.length,
        successful: 0,
        failed: initialFailures.length,
      });
      setShowUploadSummary(true);
      return;
    }

    setIsUploading(true);

    let successful = 0;
    const failures = [...initialFailures];

    setUploadProgress({
      current: 0,
      total: selectedFiles.length,
      successful: 0,
      failed: failures.length,
    });

    try {
      // Process images sequentially to avoid overwhelming Gemini.
      for (let index = 0; index < validFiles.length; index++) {
        const file = validFiles[index];

        try {
          // Step 1: Request a signed upload signature.
          const signatureResponse = await fetch(
            "/api/wardrobe/upload-signature",
            { method: "POST" }
          );

          if (!signatureResponse.ok) {
            throw new Error("Could not prepare image upload.");
          }

          const signature = await signatureResponse.json();

          // Step 2: Upload directly to Cloudinary.
          const formData = new FormData();

          formData.append("file", file);
          formData.append("api_key", signature.apiKey);
          formData.append("timestamp", String(signature.timestamp));
          formData.append("folder", signature.folder);
          formData.append("signature", signature.signature);

          const cloudinaryResponse = await fetch(
            `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
            {
              method: "POST",
              body: formData,
            }
          );

          if (!cloudinaryResponse.ok) {
            throw new Error("Cloudinary image upload failed.");
          }

          const uploadedImage = await cloudinaryResponse.json();

          // Step 3: Analyse the image with Gemini and save it to Neon.
          const saveResponse = await fetch("/api/wardrobe", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              imageUrl: uploadedImage.secure_url,
              cloudinaryPublicId: uploadedImage.public_id,
            }),
          });

          const savedData = await saveResponse.json();

          if (!saveResponse.ok) {
            throw new Error(
              savedData.error || "Could not save wardrobe item."
            );
          }

          if (!savedData.item) {
            throw new Error(
              "The server response did not contain a saved wardrobe item."
            );
          }

          const savedItem = savedData.item;

          // Step 4: Add the saved item to the UI.
          setItems((current) => [
            {
              id: savedItem.id,
              name: savedItem.name,
              category:
                categoryFromDb[savedItem.category] ??
                savedItem.category,
              image: savedItem.imageUrl,
            },
            ...current,
          ]);

          successful++;
        } catch (error) {
          console.error(`Upload failed for ${file.name}:`, error);

          failures.push(
            `${file.name} — ${
              error instanceof Error
                ? error.message
                : "Something went wrong."
            }`
          );
        }

        // Update progress after each image.
        setUploadProgress({
          current: initialFailures.length + index + 1,
          total: selectedFiles.length,
          successful,
          failed: failures.length,
        });
      }
    } finally {
      setUploadFailures(failures);

      setUploadProgress({
        current: selectedFiles.length,
        total: selectedFiles.length,
        successful,
        failed: failures.length,
      });

      setIsUploading(false);
      setShowUploadSummary(true);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);

    if (!isUploading) {
      addFiles(event.dataTransfer.files);
    }
  }

  // Delete an item from Cloudinary and Neon.
  async function removeItem(id: string) {
    setUploadError("");

    try {
      const response = await fetch(`/api/wardrobe/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Could not delete this wardrobe item.");
      }

      setItems((current) => current.filter((item) => item.id !== id));
    } catch (error) {
      console.error("Delete wardrobe item error:", error);

      setUploadError(
        error instanceof Error
          ? error.message
          : "Something went wrong while deleting."
      );
    }
  }

  const filteredItems = items.filter((item) => {
    const matchesCategory =
      activeCategory === "All pieces" ||
      item.category === activeCategory;

    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const categoryCount = (category: string) =>
    category === "All pieces"
      ? items.length
      : items.filter((item) => item.category === category).length;

  const pageTitle =
    view === "overview" ? "Overview" : "My wardrobe";

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#382C27]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#382C27]/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#382C27]/10 bg-[#F8F6F1] px-6 py-7 transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="font-[family-name:var(--font-cormorant)] text-4xl font-semibold tracking-[0.12em]"
          >
            VESTRA
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-10 mt-2 text-[9px] uppercase tracking-[0.28em] text-[#907968]">
          Your personal style universe
        </p>

        <p className="mb-4 text-[9px] uppercase tracking-[0.22em] text-[#A3978D]">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            const active =
              item.href ===
              (view === "overview"
                ? "/dashboard"
                : "/dashboard/wardrobe");

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 text-xs transition ${
                  active
                    ? "bg-[#E7DFD5] text-[#382C27]"
                    : "text-[#82766D] hover:bg-[#EFEAE2] hover:text-[#382C27]"
                }`}
              >
                <Icon size={17} strokeWidth={1.5} />

                {item.label}

                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#907968]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Categories are only shown inside My Wardrobe. */}
        {view === "wardrobe" && (
          <>
            <div className="mb-4 mt-12 flex items-center justify-between">
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#A3978D]">
                Categories
              </p>

              <span className="text-[10px] text-[#A3978D]">
                {items.length}
              </span>
            </div>

            <div className="space-y-1">
              {categories.map((category) => {
                const Icon = category.icon;
                const active = activeCategory === category.name;

                return (
                  <button
                    key={category.name}
                    onClick={() => {
                      setActiveCategory(category.name);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-xs transition ${
                      active
                        ? "text-[#382C27]"
                        : "text-[#82766D] hover:bg-[#EFEAE2]"
                    }`}
                  >
                    <Icon size={16} strokeWidth={1.4} />

                    <span className="flex-1">{category.name}</span>

                    <span className="text-[10px] text-[#A3978D]">
                      {categoryCount(category.name)}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="mt-auto border-t border-[#382C27]/10 pt-5">
          <Link
            href="/dashboard/settings"
            className="flex items-center gap-3 px-3 py-2 text-xs text-[#82766D] transition hover:text-[#382C27]"
          >
            <Settings size={17} strokeWidth={1.5} />
            Settings
          </Link>

          <div className="mt-5 flex items-center gap-3 border-t border-[#382C27]/10 pt-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E7DFD5] font-[family-name:var(--font-cormorant)] text-lg">
              V
            </div>

            <div>
              <p className="text-xs font-medium">Your profile</p>
              <p className="mt-1 text-[10px] text-[#A3978D]">
                Personal wardrobe
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-[260px]">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#382C27]/10 bg-[#F8F6F1]/90 px-5 backdrop-blur-md sm:px-8 lg:px-12">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-[9px] uppercase tracking-[0.24em] text-[#A3978D]">
                Your space
              </p>

              <p className="mt-1 text-xs text-[#82766D]">
                Dashboard / {pageTitle}
                {view === "wardrobe" &&
                  activeCategory !== "All pieces" &&
                  ` / ${activeCategory}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden h-7 w-px bg-[#382C27]/10 sm:block" />

            <div className="flex items-center gap-3">
              <UserButton />
              <span className="hidden text-xs sm:block">
                My account
              </span>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] px-5 py-9 sm:px-8 lg:px-12 lg:py-12">
          {/* OVERVIEW PAGE */}
          {view === "overview" && <OverviewContent items={items} />}

          {/* MY WARDROBE PAGE */}
          {view === "wardrobe" && (
            <>
              {/* Page heading */}
              <section className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#907968]">
                    Build your collection
                  </p>

                  <h1 className="mt-3 font-[family-name:var(--font-cormorant)] text-5xl leading-tight sm:text-6xl">
                    Your wardrobe,{" "}
                    <span className="italic text-[#907968]">
                      your world.
                    </span>
                  </h1>

                  <p className="mt-3 max-w-lg text-xs leading-6 text-[#82766D]">
                    Every piece you own, all in one place. Organise
                    your collection and discover new ways to wear it.
                  </p>
                </div>

                <button
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-fit items-center gap-3 bg-[#382C27] px-5 py-3.5 text-[10px] uppercase tracking-[0.17em] text-[#F8F6F1] transition hover:bg-[#907968] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={15} />
                  {isUploading ? "Uploading..." : "Add to wardrobe"}
                </button>
              </section>

              {/* Wardrobe statistics */}
              <section className="mt-10 grid gap-3 sm:grid-cols-3">
                <div className="border border-[#382C27]/10 bg-[#EFEAE2] p-5 sm:p-6">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-[#82766D]">
                    Total wardrobe pieces
                  </p>

                  <p className="mt-5 font-[family-name:var(--font-cormorant)] text-5xl">
                    {items.length.toString().padStart(2, "0")}
                  </p>

                  <p className="mt-2 text-[10px] text-[#A3978D]">
                    Pieces in your collection
                  </p>
                </div>

                <div className="border border-[#382C27]/10 bg-[#EFEAE2] p-5 sm:p-6">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-[#82766D]">
                    Categories explored
                  </p>

                  <p className="mt-5 font-[family-name:var(--font-cormorant)] text-5xl">
                    {categories
                      .filter(
                        (category) =>
                          category.name !== "All pieces" &&
                          categoryCount(category.name) > 0
                      )
                      .length.toString()
                      .padStart(2, "0")}
                  </p>

                  <p className="mt-2 text-[10px] text-[#A3978D]">
                    Categories with items
                  </p>
                </div>

                <div className="border border-[#382C27]/10 bg-[#EFEAE2] p-5 sm:p-6">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-[#82766D]">
                    Your style journey
                  </p>

                  <p className="mt-5 font-[family-name:var(--font-cormorant)] text-3xl italic">
                    Just beginning.
                  </p>

                  <p className="mt-2 text-[10px] text-[#A3978D]">
                    Every great look starts somewhere
                  </p>
                </div>
              </section>

              {/* Upload area */}
              <section className="mt-12">
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.25em] text-[#907968]">
                      Build your collection
                    </p>

                    <h2 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl">
                      Bring your wardrobe in.
                    </h2>
                  </div>

                  <span className="hidden text-[10px] text-[#A3978D] sm:block">
                    JPG, PNG, WEBP
                  </span>
                </div>

                <div
                  onDragOver={(event) => {
                    event.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={(event) => {
                    if (
                      !event.currentTarget.contains(
                        event.relatedTarget as Node
                      )
                    ) {
                      setIsDragging(false);
                    }
                  }}
                  onDrop={handleDrop}
                  className={`flex min-h-[190px] flex-col items-center justify-center border border-dashed px-5 py-9 text-center transition ${
                    isDragging
                      ? "border-[#907968] bg-[#E7DFD5]"
                      : "border-[#BFB1A4] bg-[#F1EDE6] hover:bg-[#EFEAE2]"
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E7DFD5] text-[#907968]">
                    <ImagePlus size={22} strokeWidth={1.4} />
                  </div>

                  <p className="mt-4 text-xs font-medium">
                    Drop your clothing photos here
                  </p>

                  <p className="mt-2 text-[10px] text-[#A3978D]">
                    or choose images from your device
                  </p>

                  <button
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-5 flex items-center gap-2 border border-[#382C27]/20 px-5 py-2.5 text-[9px] uppercase tracking-[0.18em] transition hover:border-[#382C27] hover:bg-[#382C27] hover:text-[#F8F6F1] disabled:opacity-50"
                  >
                    <Upload size={13} />
                    {isUploading ? "Uploading..." : "Choose photos"}
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={(event) => {
                      if (event.target.files) {
                        addFiles(event.target.files);
                      }

                      event.target.value = "";
                    }}
                  />
                </div>

                {isUploading && (
                  <div className="mt-4">
                    <div className="flex justify-between text-[10px] text-[#82766D]">
                      <span>Adding your pieces...</span>
                      <span>
                        {uploadProgress.current} / {uploadProgress.total}
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 overflow-hidden bg-[#E7DFD5]">
                      <div
                        className="h-full bg-[#907968] transition-all"
                        style={{
                          width: `${
                            uploadProgress.total
                              ? (uploadProgress.current /
                                  uploadProgress.total) *
                                100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {showUploadSummary && (
                  <div className="mt-4 border border-[#382C27]/10 bg-[#F1EDE6] p-4">
                    <p className="text-xs font-medium">
                      Upload complete
                    </p>

                    <p className="mt-1 text-[10px] text-[#82766D]">
                      {uploadProgress.successful} successful
                      {uploadProgress.failed > 0 &&
                        ` · ${uploadProgress.failed} failed`}
                    </p>

                    {uploadFailures.length > 0 && (
                      <ul className="mt-3 space-y-1 text-[10px] text-red-700">
                        {uploadFailures.map((failure, index) => (
                          <li key={index}>{failure}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {uploadError && (
                  <p role="alert" className="mt-3 text-xs text-red-700">
                    {uploadError}
                  </p>
                )}

                <p className="mt-3 text-[10px] text-[#A3978D]">
                  Your wardrobe is securely saved to your personal
                  account.
                </p>
              </section>

              {/* Wardrobe collection */}
              <section className="mt-14">
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.25em] text-[#907968]">
                      Curated by you
                    </p>

                    <h2 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl">
                      Your collection
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 border-b border-[#382C27]/20 pb-2">
                    <Search size={15} className="text-[#A3978D]" />

                    <input
                      value={search}
                      onChange={(event) =>
                        setSearch(event.target.value)
                      }
                      placeholder="Find a piece..."
                      className="w-full bg-transparent text-xs outline-none placeholder:text-[#A3978D] sm:w-40"
                    />
                  </div>
                </div>

                {/* Category tabs */}
                <div className="mt-7 flex gap-5 overflow-x-auto border-b border-[#382C27]/10 pb-3">
                  {categories.map((category) => (
                    <button
                      key={category.name}
                      onClick={() =>
                        setActiveCategory(category.name)
                      }
                      className={`shrink-0 text-[10px] transition ${
                        activeCategory === category.name
                          ? "border-b border-[#382C27] pb-3 font-medium text-[#382C27]"
                          : "text-[#A3978D] hover:text-[#382C27]"
                      }`}
                    >
                      {category.name}

                      <span className="ml-1.5 text-[9px]">
                        {categoryCount(category.name)}
                      </span>
                    </button>
                  ))}
                </div>

                {filteredItems.length > 0 ? (
                  <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                    {filteredItems.map((item) => (
                      <article key={item.id} className="group">
                        <div className="relative aspect-[4/5] overflow-hidden bg-[#E7DFD5]">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />

                          <button
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center bg-[#F8F6F1]/90 text-[#382C27] opacity-100 transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <p className="mt-3 truncate text-xs capitalize">
                          {item.name}
                        </p>

                        <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-[#A3978D]">
                          {item.category}
                        </p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="mt-7 flex min-h-[230px] flex-col items-center justify-center border border-[#382C27]/10 bg-[#F1EDE6] px-5 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E7DFD5] text-[#907968]">
                      <Shirt size={21} strokeWidth={1.3} />
                    </div>

                    <h3 className="mt-5 font-[family-name:var(--font-cormorant)] text-2xl">
                      {items.length === 0
                        ? "Your wardrobe starts here."
                        : "Nothing in this category yet."}
                    </h3>

                    <p className="mt-2 max-w-xs text-[10px] leading-5 text-[#A3978D]">
                      {items.length === 0
                        ? "Add the pieces you already own and start discovering new ways to wear them."
                        : "Try another category or add a new piece to your collection."}
                    </p>

                    <button
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-5 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-[#907968] hover:text-[#382C27] disabled:opacity-50"
                    >
                      Add your first piece
                      <ArrowUpRight size={13} />
                    </button>
                  </div>
                )}
              </section>

              {/* AI stylist teaser */}
              <section className="mt-16 overflow-hidden bg-[#382C27] px-7 py-9 text-[#F8F6F1] sm:px-10 sm:py-12">
                <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.3em] text-[#C3B3A3]">
                      A new way to get dressed
                    </p>

                    <h2 className="mt-4 max-w-xl font-[family-name:var(--font-cormorant)] text-4xl leading-tight sm:text-5xl">
                      Your clothes. Your creativity.{" "}
                      <span className="italic text-[#C3B3A3]">
                        A little AI magic.
                      </span>
                    </h2>

                    <p className="mt-4 max-w-md text-xs leading-6 text-[#F8F6F1]/60">
                      Your personal stylist will help you discover
                      combinations from the clothes you already own.
                    </p>
                  </div>

                  <Link
                    href="/dashboard/stylist"
                    className="flex w-fit shrink-0 items-center gap-3 border border-[#F8F6F1]/30 px-5 py-3.5 text-[9px] uppercase tracking-[0.17em] transition hover:bg-[#F8F6F1] hover:text-[#382C27]"
                  >
                    Explore AI stylist
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}