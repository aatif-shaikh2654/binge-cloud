"use client";

import { cn } from "@/shared/lib/utils";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const ZOOM_QUERY_PARAM = "zoom";

interface ZoomableImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  sizes?: string;
  className?: string;
  imageClassName?: string;
  originalImageSrc?: string;
  priority?: boolean;
}

const ZoomableImage: React.FC<ZoomableImageProps> = ({
  src,
  alt,
  fill,
  sizes,
  className,
  imageClassName,
  originalImageSrc,
  priority,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [initialDistance, setInitialDistance] = useState<number | null>(null);
  const [initialScale, setInitialScale] = useState(1);
  const hasPushedHistoryRef = useRef(false);
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    document.body.style.overflow = "";
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
    }
    resetTimeoutRef.current = setTimeout(() => {
      setScale(1);
      setPosition({ x: 0, y: 0 });
      resetTimeoutRef.current = null;
    }, 300);
  }, []);

  const handleClose = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      closeModal();

      if (hasPushedHistoryRef.current) {
        hasPushedHistoryRef.current = false;
        const params = new URLSearchParams(window.location.search);
        if (params.has(ZOOM_QUERY_PARAM)) {
          window.history.back();
        }
      }
    },
    [closeModal],
  );

  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      if (!params.has(ZOOM_QUERY_PARAM)) {
        hasPushedHistoryRef.current = false;
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isOpen, handleClose, closeModal]);

  const handleOpen = () => {
    if (isOpen) return;
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }
    setScale(1);
    setPosition({ x: 0, y: 0 });
    setIsOpen(true);
    document.body.style.overflow = "hidden";

    const params = new URLSearchParams(window.location.search);
    if (params.has(ZOOM_QUERY_PARAM)) {
      params.delete(ZOOM_QUERY_PARAM);
      const baseSearch = params.toString();
      const baseUrl = `${window.location.pathname}${baseSearch ? `?${baseSearch}` : ""}${window.location.hash}`;
      window.history.replaceState(null, "", baseUrl);
    }

    params.set(ZOOM_QUERY_PARAM, "true");
    const nextUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.pushState(null, "", nextUrl);
    hasPushedHistoryRef.current = true;
  };

  const handleZoomIn = (e: React.MouseEvent) => {
    e.stopPropagation();
    setScale((prev) => Math.min(prev + 0.5, 4));
  };

  const handleZoomOut = (e: React.MouseEvent) => {
    e.stopPropagation();
    setScale((prev) => {
      const newScale = Math.max(prev - 0.5, 1);
      if (newScale === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return newScale;
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && scale > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    const delta = -e.deltaY * 0.01;
    setScale((prev) => {
      const newScale = Math.min(Math.max(prev + delta, 1), 4);
      if (newScale === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return newScale;
    });
  };

  const getDistance = (touches: React.TouchList) => {
    if (touches.length < 2) return 0;
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      setInitialDistance(getDistance(e.touches));
      setInitialScale(scale);
    } else if (e.touches.length === 1 && scale > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && initialDistance !== null) {
      const currentDistance = getDistance(e.touches);
      const scaleFactor = currentDistance / initialDistance;
      const newScale = Math.min(Math.max(initialScale * scaleFactor, 1), 4);
      setScale(newScale);
      if (newScale === 1) {
        setPosition({ x: 0, y: 0 });
      }
    } else if (e.touches.length === 1 && isDragging && scale > 1) {
      setPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y,
      });
    }
  };

  const handleTouchEnd = () => {
    setInitialDistance(null);
    setIsDragging(false);
  };

  const modalContent = isOpen ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="dark fixed inset-0 z-99999 bg-black/95 flex items-center justify-center animate-in fade-in duration-200 touch-none"
      onClick={handleClose}
      onWheel={handleWheel}
    >
      <div
        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 flex items-center gap-1 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={scale <= 1}
          className="flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          aria-label="Zoom out"
          title="Zoom out"
        >
          <ZoomOut className="size-5" />
        </button>
        <span className="w-12 text-center text-sm font-semibold tabular-nums text-foreground">
          {Math.round(scale * 100)}%
        </span>
        <button
          type="button"
          onClick={handleZoomIn}
          disabled={scale >= 4}
          className="flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          aria-label="Zoom in"
          title="Zoom in"
        >
          <ZoomIn className="size-5" />
        </button>
        <span className="mx-1 h-6 w-px bg-border" aria-hidden />
        <button
          type="button"
          onClick={handleClose}
          className="flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          aria-label="Close"
          title="Close"
        >
          <X className="size-5" />
        </button>
      </div>

      <div
        className="relative w-[90vw] h-[90vh] flex items-center justify-center overflow-hidden"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div
          className={cn(
            "relative w-full h-full transition-transform duration-200",
            scale > 1 ? "cursor-grab" : "cursor-default",
            isDragging && "cursor-grabbing transition-none",
          )}
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
          }}
          onMouseDown={handleMouseDown}
          onClick={(e) => e.stopPropagation()}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <Image
            src={originalImageSrc || src}
            alt={alt}
            fill
            className="object-contain"
            sizes="100vw"
            priority
          />
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <div
        className={cn("relative cursor-pointer group w-full h-full", className)}
        onClick={handleOpen}
      >
        <Image
          src={src}
          alt={alt}
          fill={fill}
          sizes={sizes}
          priority={priority}
          className={cn("transition-transform duration-1000", imageClassName)}
        />
      </div>
      {isOpen && createPortal(modalContent, document.body)}
    </>
  );
};

export default ZoomableImage;
