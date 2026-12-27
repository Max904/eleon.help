import { Str } from "../components/Str";
import { ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Section } from "../components/Section";
import { FancyText } from "../components/FancyText";
import { Flex } from "../components/Flex";
import { useAppContext } from "../hooks/useAppContext";
import { resetApp } from "../misc/resetApp";
import { FancyLink } from "../components/FancyLink";
import { IconReset } from "../components/icons";
import { PageTitle } from "../components/PageTitle";
import styles from "./ScreenAbout.module.css";

export function ScreenAbout(): ReactNode {
  const { needsAppUpdate, updateApp } = useAppContext();
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <main className="center content-wide">
      <Flex
        className="content-narrow"
        direction="column"
        gap="large"
        padding="large"
      >
        <PageTitle title={t("navigation.about")} />

        <Flex direction="column" gap="xlarge">
          {needsAppUpdate && (
            <div className={styles.updateBanner}>
              <Card>
                <Flex gap="medium" align="center">
                  <Flex direction="column" flex="auto">
                    <FancyText tag="span" fontSize="large" fontWeight="medium">
                      <Str id="banners.updateReady.description" />
                    </FancyText>
                    <FancyLink to="/changelog/" reloadDocument>
                      <Str id="banners.updateReady.whatsNew" />
                    </FancyLink>
                  </Flex>
                  <Button variant="filled" type="button" onClick={updateApp}>
                    <Str id="banners.updateReady.update" />
                  </Button>
                </Flex>
              </Card>
            </div>
          )}

          <Section
            heading={
              <FancyText tag="h2" fontWeight="medium">
                <Str id="more.contact.heading" />
              </FancyText>
            }
          >
            <FancyText tag="p">
              <Trans
                i18nKey="more.contact.intro"
                components={{
                  homepage: <FancyLink to="https://www.wavebeem.com" />,
                }}
              />
            </FancyText>
            <FancyText tag="p">
              The 17-type Eleons matchup chart is based on the community chart
              by Brumblin (&copy; Brumblin).
            </FancyText>
          </Section>

          <Section
            heading={
              <FancyText inline tag="h2" fontSize="xlarge" fontWeight="medium">
                <Str id="more.help.heading" />
              </FancyText>
            }
          >
            <Flex direction="column" gap="large">
              <Flex direction="column" align="flex-start" gap="small">
                <Button variant="outlined" size="small" onClick={resetApp}>
                  <IconReset size={16} />
                  <Str id="more.help.serviceWorker.button" />
                </Button>
              </Flex>
              <FancyText tag="p">
                <Str id="more.help.serviceWorker.description" />
              </FancyText>
            </Flex>
          </Section>

          <Section
            heading={
              <FancyText inline tag="h2" fontSize="xlarge" fontWeight="medium">
                <Str id="more.openSource.heading" />
              </FancyText>
            }
          >
            <FancyText tag="p">
              <Trans
                i18nKey="more.openSource.description"
                components={{
                  github: (
                    <FancyLink to="https://github.com/wavebeem/pkmn.help" />
                  ),
                }}
              />
            </FancyText>
          </Section>

          <Section
            heading={
              <FancyText inline tag="h2" fontSize="xlarge" fontWeight="medium">
                <Str id="more.legalInfo.heading" />
              </FancyText>
            }
          >
            <Flex direction="column" gap="large">
              <FancyText tag="p">
                This is an unofficial fan-made type calculator for the Roblox
                game Eleons. It is not affiliated with or endorsed by Roblox
                Corporation or the creators of Eleons.
              </FancyText>

              <FancyText tag="p">
                Eleons type chart &copy; Brumblin. Original PKMN.help site
                &copy; 2013&ndash;{year}{" "}
                <FancyLink to="https://www.wavebeem.com">wavebeem</FancyLink>.
              </FancyText>

              <FancyText tag="p">
                Eleons is a trademark of its respective owners. No copyright or
                trademark infringement is intended.
              </FancyText>

              <FancyText tag="p">
                This site uses the Roboto font, licensed under the{" "}
                <FancyLink to="https://www.apache.org/licenses/LICENSE-2.0">
                  Apache License 2.0
                </FancyLink>
                .
              </FancyText>

              <FancyText tag="p">
                This site also uses these{" "}
                <FancyLink to="/licenses/" reloadDocument>
                  open source packages
                </FancyLink>
                .
              </FancyText>
            </Flex>
          </Section>
        </Flex>
      </Flex>
    </main>
  );
}
