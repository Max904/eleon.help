import { Str } from "../components/Str";
import { clsx } from "clsx";
import { ReactNode, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { useSessionStorage } from "usehooks-ts";
import { ClearChoices } from "../components/ClearChoices";
import { CopyButton } from "../components/CopyButton";
import { FancyText } from "../components/FancyText";
import { Flex } from "../components/Flex";
import { Matchups } from "../components/Matchups";
import { MultiTypeSelector } from "../components/MultiTypeSelector";
import { PageTitle } from "../components/PageTitle";
import { useSearch } from "../hooks/useSearch";
import {
  MAX_TYPES,
  Type,
  normalizeTypes,
  typesFromString,
} from "../misc/data-types";
import styles from "./ScreenDefense.module.css";

export function ScreenDefense(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const search = useSearch();

  const [types, setTypes] = useSessionStorage<Type[]>("defense.types", []);

  useEffect(() => {
    setTypes((types) => normalizeTypes(types).slice(0, MAX_TYPES));
  }, [setTypes]);

  useEffect(() => {
    if (!location.search) {
      return;
    }
    if (search.has("types")) {
      setTypes(
        typesFromString(search.get("types") || "basic").slice(0, MAX_TYPES),
      );
    }
    navigate({ ...location, search: "" }, { replace: true });
  }, [search, location, navigate]);

  const permalink = new URL(window.location.href);
  {
    const typesSet = [...new Set(types)];
    if (typesSet.length >= 0) {
      permalink.searchParams.set("types", typesSet.join(" "));
    }
  }

  const resetDefense = useCallback((): void => {
    setTypes([]);
    navigate({ ...location, search: "" }, { replace: true });
  }, [setTypes, navigate, location]);

  return (
    <main className={clsx(styles.root, "content-wide center")}>
      <PageTitle title={t("defense.mode.solo")} />

      <Flex direction="column" gap="xlarge">
        <Flex direction="column" gap="medium">
          <FancyText tag="h2" fontSize="large" fontWeight="medium">
            <Str id="defense.chooseTypes" />
          </FancyText>
          <MultiTypeSelector
            value={types}
            onChange={setTypes}
            limit={MAX_TYPES}
          />
        </Flex>

        <Flex gap="medium" wrap>
          <CopyButton text={permalink.href}>
            <Str id="general.copyLink" />
          </CopyButton>
          <ClearChoices onClick={resetDefense} />
        </Flex>
      </Flex>

      <Flex direction="column" gap="large">
        <Matchups kind="defense" types={types} />
      </Flex>
    </main>
  );
}
