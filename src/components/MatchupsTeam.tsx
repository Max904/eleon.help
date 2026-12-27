import { Str } from "./Str";
import { clsx } from "clsx";
import { Fragment, ReactNode, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  effectivenessToMatchupKey,
  matchupFor,
  MatchupKey,
  matchupKeys,
} from "../misc/data-matchups";
import { Type, types } from "../misc/data-types";
import { useBrowserSize } from "../misc/useBrowserSize";
import { Badge } from "./Badge";
import { CollapsibleSection } from "./CollapsibleSection";
import { EffectivenessSymbol } from "./EffectivenessSymbol";
import styles from "./MatchupsTeam.module.css";

export interface MatchupsTeamProps {
  typesList: Type[][];
}

export function MatchupsTeam({ typesList }: MatchupsTeamProps): ReactNode {
  const { t } = useTranslation();

  const rows = types.map((attackType) => {
    const counts: Record<MatchupKey, number> = {
      extremelyEffective: 0,
      superEffective: 0,
      effective: 0,
      notVeryEffective: 0,
      mostlyIneffective: 0,
      hasNoEffect: 0,
    };

    for (const defenseTypes of typesList) {
      const eff = matchupFor({
        defenseTypes,
        offenseType: attackType,
      });
      counts[effectivenessToMatchupKey(eff)]++;
    }

    return { type: attackType, counts };
  });

  function updateScrollInfo(root: HTMLDivElement): void {
    const { scrollLeft, scrollWidth, clientWidth, dataset } = root;
    dataset.scrollStart = String(scrollLeft === 0);
    dataset.scrollEnd = String(scrollLeft + clientWidth === scrollWidth);
  }

  // Subscribe to browser size changes so that this component re-renders when
  // the browser is resized. We also need to update the table on any render too,
  // since that might change the size of the table.
  const _size = useBrowserSize();

  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (wrapperRef.current) {
      updateScrollInfo(wrapperRef.current);
    }
  });

  return (
    <div className={styles.root}>
      <div
        className={clsx(
          styles.tableWrapperWrapper,
          "focus-simple",
          "tabular-nums",
        )}
      >
        <div
          className={clsx(styles.tableWrapper, "focus-none")}
          tabIndex={0}
          ref={wrapperRef}
          onScroll={(event) => {
            updateScrollInfo(event.currentTarget);
          }}
        >
          <table>
            <thead>
              <tr>
                <th className={styles.thCorner}>
                  <Str id="defense.team.type" />
                </th>
                {matchupKeys.map((key) => (
                  <th
                    key={key}
                    className={styles.thTop}
                    aria-label={t(`general.matchupKeys.${key}`)}
                    title={t(`general.matchupKeys.${key}`)}
                  >
                    <EffectivenessSymbol value={key} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ type, counts }) => (
                <tr key={type}>
                  <th className={styles.thLeft}>
                    <Badge type={type} size="small" variant="ghost" />
                  </th>
                  {matchupKeys.map((key) => {
                    const count = counts[key];
                    return (
                      <td key={key} className={styles.td} data-count={count}>
                        {count === 0 ? "-" : count}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <CollapsibleSection
        heading={t("general.matchupKeys.heading")}
        size="small"
      >
        <dl className={styles.symbolMeanings}>
          {matchupKeys.map((key) => (
            <Fragment key={key}>
              <dt>
                <EffectivenessSymbol value={key} />
              </dt>
              <dd>
                <Str id={`general.matchupKeys.${key}`} />
              </dd>
            </Fragment>
          ))}
        </dl>
      </CollapsibleSection>
    </div>
  );
}
