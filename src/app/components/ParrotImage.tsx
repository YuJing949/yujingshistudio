import React from "react";

const dimensions = {
  base: [3741, 3000],
  lineup: [5364, 2656],
  shoulder: [924, 705],
};

interface ParrotImageProps {
  name: keyof typeof dimensions;
  alt: string;
  sizes?: string;
  className?: string;
  eager?: boolean;
}

export function ParrotImage({ name, alt, sizes = "100vw", className = "block w-full h-auto", eager }: ParrotImageProps) {
  const [width, height] = dimensions[name];
  const path = (size: number) => `/images/parrot/${name}-${size}.webp`;
  return (
    <img
      src={path(name === "shoulder" ? 924 : 1920)}
      srcSet={name === "shoulder" ? undefined : [960, 1920, 2880].map(size => `${path(size)} ${size}w`).join(", ")}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      decoding="async"
      loading={eager ? "eager" : "lazy"}
      className={className}
    />
  );
}
