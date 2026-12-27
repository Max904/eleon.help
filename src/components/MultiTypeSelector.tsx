import { clsx } from "clsx";
import { typeColor, typeColorBG } from "../misc/colors";
import { MAX_TYPES, Type, types } from "../misc/data-types";
import styles from "./MultiTypeSelector.module.css";
import { customProperties } from "../misc/customProperties";
import { Flex } from "./Flex";
import { ReactNode } from "react";
import { TypeIcon } from "./TypeIcon";
import { IconCheck } from "./icons";
import { Str } from "./Str";

type MultiTypeSelectorProps = {
  onChange(types: Type[]): void;
  value: Type[];
  limit?: number;
};

export function MultiTypeSelector({
  onChange,
  value,
  limit = MAX_TYPES,
}: MultiTypeSelectorProps): ReactNode {
  return (
    <div className={styles.root} data-limit={limit}>
      {types.map((type) => {
        const isChecked = value.includes(type);
        return (
          <button
            onClick={() => {
              const types = new Set(value);
              if (isChecked) {
                types.delete(type);
              } else {
                types.add(type);
              }
              const newValue = [...types].slice(-limit);
              onChange(newValue);
            }}
            aria-pressed={isChecked}
            key={type}
            data-type={type}
            className={clsx(styles.button, "select-none")}
            style={customProperties({
              "--type-color-bg": typeColorBG(type),
              "--type-color": typeColor(type),
            })}
          >
            <Flex tag="span" gap="medium" justify="flex-start" align="center">
              <span className={styles.checkbox}>
                <TypeIcon type={type} size={24} className={styles.type} />
                <IconCheck size={24} strokeWidth={4} className={styles.check} />
              </span>
              <span className={styles.text}>
                <Str id={`types.${type}`} />
              </span>
            </Flex>
          </button>
        );
      })}
    </div>
  );
}
