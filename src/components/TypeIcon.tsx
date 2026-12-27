import { clsx } from "clsx";
import { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { Type } from "../misc/data-types";
import styles from "./TypeIcon.module.css";
import air from "../assets/types/air.png";
import basic from "../assets/types/basic.png";
import bug from "../assets/types/bug.png";
import dark from "../assets/types/dark.png";
import earth from "../assets/types/earth.png";
import electric from "../assets/types/electric.png";
import fairy from "../assets/types/fairy.png";
import fire from "../assets/types/fire.png";
import flora from "../assets/types/flora.png";
import frost from "../assets/types/frost.png";
import martial from "../assets/types/martial.png";
import metal from "../assets/types/metal.png";
import mystic from "../assets/types/mystic.png";
import psychic from "../assets/types/psychic.png";
import soul from "../assets/types/soul.png";
import toxic from "../assets/types/toxic.png";
import water from "../assets/types/water.png";

export type TypeIconProps = Omit<
  HTMLAttributes<HTMLSpanElement>,
  "children"
> & {
  type: Type;
  size: string | number;
};

// Monochrome silhouettes traced from the in-game Eleons type symbols.
// They are rendered as alpha masks so `currentColor` controls their color.
// The Toxic symbol is a temporary placeholder until an in-game screenshot
// of that symbol is available.
const map: Record<Type, string | null> = {
  air,
  basic,
  bug,
  dark,
  earth,
  electric,
  fairy,
  fire,
  flora,
  frost,
  martial,
  metal,
  mystic,
  psychic,
  soul,
  toxic,
  water,
  none: null,
};

export function TypeIcon({
  type,
  size,
  className,
  style,
  ...props
}: TypeIconProps): ReactNode {
  const icon = map[type];
  const iconStyle: CSSProperties = icon
    ? {
        width: size,
        height: size,
        backgroundColor: "currentColor",
        WebkitMaskImage: `url(${icon})`,
        maskImage: `url(${icon})`,
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        ...style,
      }
    : {
        width: size,
        height: size,
        ...style,
      };

  return (
    <span
      aria-hidden="true"
      data-type-icon={type}
      className={clsx(styles.icon, className)}
      style={iconStyle}
      {...props}
    />
  );
}
