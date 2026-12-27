import { Str } from "../components/Str";
import { clsx } from "clsx";
import { ReactNode, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { useSessionStorage } from "usehooks-ts";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { ClearChoices } from "../components/ClearChoices";
import { CopyButton } from "../components/CopyButton";
import { FancyText } from "../components/FancyText";
import { Flex } from "../components/Flex";
import { IconButton } from "../components/IconButton";
import { IconAdd, IconEdit, IconRemove } from "../components/icons";
import { MatchupsTeam } from "../components/MatchupsTeam";
import { MultiTypeSelector } from "../components/MultiTypeSelector";
import { PageTitle } from "../components/PageTitle";
import { PlainBadge } from "../components/PlainBadge";
import { useSearch } from "../hooks/useSearch";
import {
  MAX_TYPES,
  Type,
  normalizeTypes,
  typesFromString,
} from "../misc/data-types";
import styles from "./ScreenDefenseTeam.module.css";

export function ScreenDefenseTeam(): ReactNode {
  const { t } = useTranslation();
  const search = useSearch();
  const navigate = useNavigate();
  const location = useLocation();
  const [teamTypes, setTeamTypes] = useSessionStorage<Type[][]>(
    "defenseTeam.types",
    [],
  );
  const [teamIndex, setTeamIndex] = useState(-1);

  useEffect(() => {
    setTeamTypes((teamTypes) =>
      teamTypes.map((types) => normalizeTypes(types).slice(0, MAX_TYPES)),
    );
  }, [setTeamTypes]);

  useEffect(() => {
    if (!location.search) {
      return;
    }
    if (search.has("types")) {
      setTeamTypes(
        search.getAll("types").map((type) => {
          return typesFromString(type).slice(0, MAX_TYPES);
        }),
      );
    }
    if (search.has("add_types")) {
      const newTypes = typesFromString(search.get("add_types") || "").slice(
        0,
        MAX_TYPES,
      );
      setTeamTypes((teamTypes) => [...teamTypes, newTypes]);
    }
    navigate({ ...location, search: "" }, { replace: true });
  }, [search, location, navigate]);

  function updateTeamTypesAt(listIndex: number): (newTypes: Type[]) => void {
    return (newTypes) => {
      setTeamTypes(
        teamTypes.map((types, i) => {
          if (i === listIndex) {
            return normalizeTypes(newTypes).slice(0, MAX_TYPES);
          }
          return normalizeTypes(types).slice(0, MAX_TYPES);
        }),
      );
    };
  }

  const resetTeam = useCallback((): void => {
    setTeamTypes([]);
    setTeamIndex(-1);
    navigate({ ...location, search: "" }, { replace: true });
  }, [setTeamTypes, setTeamIndex, navigate, location]);

  const permalink = new URL(window.location.href);
  {
    for (const types of teamTypes) {
      permalink.searchParams.append("types", types.join(" "));
    }
  }

  return (
    <main className={clsx(styles.root, "content-wide center")}>
      <PageTitle title={t("defense.mode.team")} />

      <Flex direction="column" gap="xlarge">
        <Flex direction="column" gap="large">
          <Flex direction="column" gap="medium">
            <FancyText tag="h2" fontSize="large" fontWeight="medium">
              <Str id="defense.team.heading" />
            </FancyText>
            <Flex direction="column" gap="medium">
              {teamTypes.map((types, typeIndex) => {
                const name = String(typeIndex + 1);
                return (
                  <Card key={typeIndex} size="small">
                    <div className={styles.teamRow}>
                      <FancyText
                        tag="div"
                        fontWeight="medium"
                        tabularNums
                        className={styles.teamRowNumber}
                      >
                        #{name}
                      </FancyText>
                      <Flex wrap gap="small" className={styles.teamRowBadges}>
                        {types.length === 0 ? (
                          <PlainBadge>
                            <Str id="types.none" />
                          </PlainBadge>
                        ) : (
                          types.map((t) => <Badge key={t} type={t} />)
                        )}
                      </Flex>
                      <Flex gap="small" className={styles.teamRowIcons}>
                        <IconButton
                          title={t("defense.team.edit")}
                          aria-label={t("defense.team.edit")}
                          aria-pressed={typeIndex === teamIndex}
                          onClick={() => {
                            if (typeIndex === teamIndex) {
                              setTeamIndex(-1);
                            } else {
                              setTeamIndex(typeIndex);
                            }
                          }}
                        >
                          <IconEdit size={24} />
                        </IconButton>
                        <IconButton
                          title={t("defense.team.remove")}
                          aria-label={t("defense.team.remove")}
                          onClick={() => {
                            setTeamIndex(-1);
                            const teamTypesList = [...teamTypes];
                            teamTypesList.splice(typeIndex, 1);
                            setTeamTypes(teamTypesList);
                          }}
                        >
                          <IconRemove size={24} />
                        </IconButton>
                      </Flex>
                    </div>
                    <Flex
                      hidden={typeIndex !== teamIndex}
                      direction="column"
                      gap="large"
                    >
                      <Flex direction="column" gap="medium">
                        <FancyText
                          tag="h3"
                          fontSize="large"
                          fontWeight="normal"
                          fontWidth="condensed"
                        >
                          <Str id="defense.chooseTypes" />
                        </FancyText>
                        <MultiTypeSelector
                          value={types}
                          onChange={updateTeamTypesAt(typeIndex)}
                          limit={MAX_TYPES}
                        />
                      </Flex>
                    </Flex>
                  </Card>
                );
              })}
            </Flex>
          </Flex>
          <Flex>
            <Button
              variant="filled"
              onClick={() => {
                const newTypes = [...teamTypes, []];
                setTeamTypes(newTypes);
                setTeamIndex(newTypes.length - 1);
              }}
            >
              <IconAdd size={24} />
              <Str id="defense.team.add" />
            </Button>
          </Flex>
        </Flex>

        <Flex gap="medium" wrap>
          <CopyButton text={permalink.href}>
            <Str id="general.copyLink" />
          </CopyButton>
          <ClearChoices onClick={resetTeam} />
        </Flex>
      </Flex>

      <Flex direction="column" gap="xlarge">
        <Flex direction="column" gap="medium">
          <FancyText tag="h2" fontSize="large" fontWeight="medium">
            <Str id="defense.team.tableHeading" />
          </FancyText>
          <MatchupsTeam typesList={teamTypes} />
        </Flex>
      </Flex>
    </main>
  );
}
