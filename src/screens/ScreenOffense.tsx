import { Str } from "../components/Str";
import { clsx } from "clsx";
import { ReactNode, useCallback, useEffect } from "react";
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
import styles from "./ScreenOffense.module.css";

export type ScreenOffenseProps = {
  mode: "combination" | "single";
};

export function ScreenOffense({ mode }: ScreenOffenseProps): ReactNode {
  const typeLimit = MAX_TYPES;

  const { t } = useTranslation();
  const search = useSearch();
  const navigate = useNavigate();
  const location = useLocation();
  const [offenseTypes, setOffenseTypes] = useSessionStorage<Type[]>(
    "offense.types",
    [],
  );

  useEffect(() => {
    setOffenseTypes((types) => normalizeTypes(types).slice(-typeLimit));
  }, [typeLimit, setOffenseTypes]);

  useEffect(() => {
    if (!location.search) {
      return;
    }
    if (search.has("types")) {
      setOffenseTypes(
        typesFromString(search.get("types") || "").slice(-typeLimit),
      );
    }
    navigate({ ...location, search: "" }, { replace: true });
  }, [search, location]);

  const resetOffense = useCallback((): void => {
    setOffenseTypes([]);
    navigate({ ...location, search: "" }, { replace: true });
  }, [setOffenseTypes, navigate, location]);

  const permalink = new URL(window.location.href);
  if (offenseTypes.length > 0) {
    permalink.searchParams.set("types", offenseTypes.join(" "));
  }

  return (
    <main className={clsx(styles.root, "content-wide center")}>
      <PageTitle
        title={
          mode === "single"
            ? t("offense.mode.single")
            : t("offense.mode.combination")
        }
      />

      <Flex direction="column" gap="xlarge">
        <Flex direction="column" gap="medium">
          <FancyText tag="h2" fontSize="large" fontWeight="medium">
            <Str id="offense.chooseTypes" />
          </FancyText>
          <MultiTypeSelector
            value={offenseTypes}
            onChange={setOffenseTypes}
            limit={typeLimit}
          />
        </Flex>

        <Flex direction="column" gap="small">
          <Flex gap="medium" wrap>
            <CopyButton text={permalink.href}>
              <Str id="general.copyLink" />
            </CopyButton>
            <ClearChoices onClick={resetOffense} />
          </Flex>
        </Flex>
      </Flex>
      <Flex direction="column" gap="large">
        <Matchups
          kind={
            mode === "combination" ? "offense-combination" : "offense-single"
          }
          types={offenseTypes}
        />
      </Flex>
    </main>
  );
}
