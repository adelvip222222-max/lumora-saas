// @ts-nocheck
import React from "react";

interface ImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  priority?: boolean;
  className?: string;
  style?: React.CSSProperties;
  sizes?: string;
  quality?: number;
  placeholder?: string;
  blurDataURL?: string;
  objectFit?: string;
  onError?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
  onClick?: () => void;
}

export default function Image({
  src,
  alt,
  width,
  height,
  fill,
  priority,
  className,
  style,
  objectFit,
  onError,
  onClick,
  ...rest
}: ImageProps) {
  const imgStyle: React.CSSProperties = fill
    ? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: objectFit as any || "cover", ...style }
    : { objectFit: objectFit as any, ...style };

  return (
    <img
      src={src}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      className={className}
      style={imgStyle}
      onError={onError}
      onClick={onClick}
    />
  );
}
