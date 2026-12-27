import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Flex } from "../components/Flex";
import { PageTitle } from "../components/PageTitle";
import { RadioGroup } from "../components/RadioGroup";
import { Select } from "../components/Select";
import { useLanguage } from "../hooks/useLanguage";
import { useTheme } from "../hooks/useTheme";
import { getDesiredLanguage, isLang } from "../misc/detectLanguage";
import {
  formatLanguageCompletion,
  officialLanguages,
  showLang,
  unofficialLanguages,
} from "../misc/lang";

function formatOptgroupLabel(label: string) {
  return `— ${label} ————`;
}

export function ScreenSettings(): ReactNode {
  const { t, i18n } = useTranslation();
  const [language, setLanguage] = useLanguage();
  const [theme, setTheme] = useTheme();
  const autoLang = getDesiredLanguage() || "en";

  return (
    <main className="center content-wide">
      <Flex
        className="content-narrow"
        direction="column"
        gap="large"
        padding="large"
      >
        <PageTitle title={t("navigation.settings")} />

        <Flex direction="column" gap="large">
          <Select
            label={t("more.settings.language.label")}
            value={language}
            onChange={(event) => {
              setLanguage(event.target.value);
              i18n.changeLanguage(event.target.value || autoLang);
            }}
          >
            <optgroup
              label={formatOptgroupLabel(t("more.settings.language.default"))}
            >
              <option value="">
                * {showLang(autoLang)} ({formatLanguageCompletion(autoLang)})
              </option>
            </optgroup>
            <optgroup
              label={formatOptgroupLabel(t("more.settings.language.official"))}
            >
              {officialLanguages.map((lang) => {
                if (!isLang(lang)) {
                  throw new Error(`${lang} is not a valid language`);
                }
                return (
                  <option value={lang} key={lang}>
                    {showLang(lang)} ({formatLanguageCompletion(lang)})
                  </option>
                );
              })}
            </optgroup>
            <optgroup
              label={formatOptgroupLabel(
                t("more.settings.language.unofficial"),
              )}
            >
              {unofficialLanguages.map((lang) => {
                if (!isLang(lang)) {
                  throw new Error(`${lang} is not a valid language`);
                }
                return (
                  <option value={lang} key={lang}>
                    {showLang(lang)} ({formatLanguageCompletion(lang)})
                  </option>
                );
              })}
            </optgroup>
          </Select>

          <RadioGroup
            label={t("more.settings.theme.label")}
            value={theme}
            helpText={t("more.settings.theme.help")}
            options={[
              {
                value: "auto",
                label: t(`more.settings.theme.values.auto`),
              },
              {
                value: "light",
                label: t(`more.settings.theme.values.light`),
              },
              {
                value: "dark",
                label: t(`more.settings.theme.values.dark`),
              },
              {
                value: "night",
                label: t(`more.settings.theme.values.night`),
              },
            ]}
            onChange={(option) => void setTheme(option.value)}
          />
        </Flex>
      </Flex>
    </main>
  );
}
