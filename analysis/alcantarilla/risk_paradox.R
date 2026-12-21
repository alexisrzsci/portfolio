# The risk paradox chart of the Alcantarilla page, in the site's chart style.
# Residents are the published maximum estimates for each return period (report, QGIS exposure analysis);
# the chance of living through each flood in 30 years is 1 - (1 - 1/T)^30.
#
#   Rscript analysis/alcantarilla/risk_paradox.R <out-dir>                 (from the repository root)
#   python  analysis/_shared/to_webp.py <out-dir> site/projects/alcantarilla/img risk-paradox.png

suppressPackageStartupMessages({ library(dplyr); library(tidyr); library(scales) })
source("analysis/_shared/theme_portfolio.R")

args <- commandArgs(trailingOnly = TRUE)
out_dir <- if (length(args) >= 1) args[1] else "figures_R"
dir.create(out_dir, showWarnings = FALSE, recursive = TRUE)

floods <- tibble(
  T = c(10, 100, 500),
  residents = c(33, 1302, 9765)          # at most, from the even spread of the core's population
) |>
  mutate(chance = 1 - (1 - 1 / T)^30,
         flood = factor(paste0(T, "-year flood"), levels = rev(paste0(c(10, 100, 500), "-year flood"))))
stopifnot(all.equal(round(floods$chance * 100), c(96, 26, 6)))   # the values printed on the page

long <- floods |>
  pivot_longer(c(chance, residents), names_to = "measure", values_to = "value") |>
  mutate(panel = factor(recode(measure, chance = "Chance of living through it in 30 years",
                                        residents = "Residents in its flood zone (at most)"),
                        levels = c("Chance of living through it in 30 years", "Residents in its flood zone (at most)")),
         label = ifelse(measure == "chance", percent(value, accuracy = 1), label_number(accuracy = 1, big.mark = ",")(value)),
         share = value / ave(value, measure, FUN = max))   # bar length within each panel

g <- ggplot(long, aes(y = flood)) +
  geom_col(aes(x = share, fill = measure), width = 0.62) +
  geom_text(aes(x = share, label = label), hjust = -0.15, family = "Portfolio Text", size = 4.2, colour = pf$text) +
  facet_wrap(~panel, nrow = 1) +
  scale_fill_manual(values = c(chance = pf$secondary, residents = pf$accent)) +
  scale_x_continuous(limits = c(0, 1.28), expand = expansion(0)) +
  labs(title = "Likely floods reach few residents; rare ones reach thousands",
       subtitle = "Alcantarilla: chance of each flood in 30 years, 1 − (1 − 1/T)³⁰, and residents in its flood zone",
       x = NULL, y = NULL,
       caption = "Source: SNCZI (MITECO), Catastro, IGN, INE. Residents are maximums (population spread evenly over the urban core).") +
  theme_portfolio(base_size = 12, grid = "none") +
  theme(axis.text.x = element_blank(),
        axis.text.y = element_text(size = 12, colour = pf$text),
        panel.spacing = unit(2.2, "lines"),
        strip.text = element_text(size = 11.5, face = "plain", colour = pf$muted, margin = margin(b = 8)))
save_portfolio(g, file.path(out_dir, "risk-paradox.png"), 1600, 895)
cat("written", file.path(out_dir, "risk-paradox.png"), "\n")
