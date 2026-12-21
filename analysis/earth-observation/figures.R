# Charts for the Earth observation page, in the site's chart style (analysis/_shared/theme_portfolio.R).
# Same data as Alexis's own R script (R_figuras_para_practicar.R); every number on the charts is in the page text.
#
#   Rscript analysis/earth-observation/figures.R <data-dir> <out-dir>      (from the repository root)
#   python  analysis/_shared/to_webp.py <out-dir> site/projects/earth-observation/img
#
# <data-dir> holds the CSVs from the presentation package (assets/data/), which stay out of the repository:
#   marmenor_superficie_cultivo_activo.csv, marmenor_clorofila_mensual.csv, culebra_recuperacion_ndvi.csv

suppressPackageStartupMessages({ library(readr); library(dplyr); library(tidyr); library(scales) })
source("analysis/_shared/theme_portfolio.R")

args <- commandArgs(trailingOnly = TRUE)
data_dir <- if (length(args) >= 1) args[1] else "assets/data"
out_dir  <- if (length(args) >= 2) args[2] else "figures_R"
dir.create(out_dir, showWarnings = FALSE, recursive = TRUE)
csv <- function(name) read_csv(file.path(data_dir, name), show_col_types = FALSE, locale = locale(encoding = "UTF-8"))
comma <- label_number(big.mark = ",")

# ---------- Active cropland in the Campo de Cartagena ----------
cropland <- csv("marmenor_superficie_cultivo_activo.csv") |>
  rename(year = 1, ha = ha_cultivo_activo) |>
  mutate(key = year %in% c(2022, 2024, 2026))       # the three years the text compares
top <- max(cropland$ha)
g_crop <- ggplot(cropland, aes(year, ha)) +
  geom_col(aes(fill = key), width = 0.72) +
  scale_fill_manual(values = c(`FALSE` = pf$secondary, `TRUE` = pf$primary)) +
  geom_text(data = filter(cropland, key), aes(label = comma(ha)), vjust = -0.6,
            family = "Portfolio Text", size = 3.6, colour = pf$text) +
  annotate("segment", x = 2020.5, xend = 2020.5, y = 0, yend = top * 1.08, colour = pf$muted, linewidth = 0.4, linetype = "22") +
  label_text(x = 2020.35, y = top * 1.08, label = "Mar Menor law\n(Law 3/2020)", hjust = 1, vjust = 1, colour = pf$muted, size = 3.2) +
  scale_x_continuous(breaks = seq(2006, 2026, 4), expand = expansion(add = 0.6)) +
  scale_y_continuous(labels = comma, expand = expansion(mult = c(0, 0.1))) +
  labs(title = "Active cropland follows the weather, not the 2020 law",
       subtitle = "Hectares of cropland in active growth (annual 90th-percentile NDVI above 0.5), Campo de Cartagena",
       x = NULL, y = NULL,
       caption = "Source: Landsat 5, 7, 8 and 9 (USGS/NASA), harmonised; Google Earth Engine. Own analysis.") +
  theme_portfolio()
save_portfolio(g_crop, file.path(out_dir, "chart-active-cropland.png"), 1800, 1000)

# ---------- Chlorophyll-index anomaly of the Mar Menor ----------
chl <- csv("marmenor_clorofila_mensual.csv") |>
  mutate(date = as.Date(paste0(mes, "-01")), up = anomalia > 0)
peak <- filter(chl, mes == "2019-11")
g_chl <- ggplot(chl, aes(date, anomalia, fill = up)) +
  geom_col(width = 24) +
  geom_hline(yintercept = 0, colour = pf$text, linewidth = 0.35) +
  scale_fill_manual(values = c(`TRUE` = pf$accent, `FALSE` = pf$secondary)) +
  # labels sit in the empty space above and below the bars, with a leader to November 2019
  annotate("segment", x = peak$date, xend = peak$date, y = 0.0735, yend = peak$anomalia + 0.002,
           colour = pf$text, linewidth = 0.3) +
  label_text(x = as.Date("2016-12-15"), y = 0.079, hjust = 0, vjust = 0.5, size = 3.4,
             label = "Nov. 2019: +0.058, after the DANA storm and the anoxia") +
  label_text(x = as.Date("2026-12-31"), y = 0.079, hjust = 1, colour = pf$accent, size = 3.3, label = "Above the usual for that month") +
  label_text(x = as.Date("2016-12-15"), y = -0.07, hjust = 0, colour = pf$secondary, size = 3.3, label = "Below the usual") +
  scale_x_date(date_breaks = "1 year", date_labels = "%Y", expand = expansion(add = 20)) +
  scale_y_continuous(limits = c(-0.078, 0.086), breaks = c(-0.04, 0, 0.04),
                     labels = function(v) ifelse(v > 0, paste0("+", v), as.character(v))) +
  # not "the peak": January 2022 (+0.069) is higher; the text only says November 2019 was far above normal
  labs(title = "Chlorophyll in the lagoon rose far above normal after the 2019 storm",
       subtitle = "Monthly anomaly of a chlorophyll index against the mean for the same month, 2017–2026",
       x = NULL, y = NULL,
       caption = "Source: 448 Sentinel-2 images (ESA, Copernicus); relative index (B3+B5)/(B3+B4), not mg/m³; Google Earth Engine. Own analysis.") +
  theme_portfolio()
save_portfolio(g_chl, file.path(out_dir, "chart-chlorophyll-anomaly.png"), 1800, 900)

# ---------- Sierra de la Culebra: recovery against an unburned control ----------
rec <- csv("culebra_recuperacion_ndvi.csv") |>
  rename(year = 1) |>
  pivot_longer(c(ndvi_quemada, ndvi_control), names_to = "zone", values_to = "ndvi") |>
  mutate(zone = recode(zone, ndvi_quemada = "Burned area", ndvi_control = "Unburned control"))
ends <- filter(rec, year == max(year))
g_rec <- ggplot(rec, aes(year, ndvi, colour = zone)) +
  annotate("rect", xmin = 2021.6, xmax = 2022.4, ymin = -Inf, ymax = Inf, fill = pf$surface) +
  label_text(x = 2022, y = 0.66, label = "Fire,\nJune 2022", colour = pf$muted, size = 3.2, vjust = 1) +
  geom_line(linewidth = 1.1) + geom_point(size = 2.2) +
  geom_text(data = ends, aes(label = zone), hjust = 0, nudge_x = 0.15, family = "Portfolio Text", size = 3.6) +
  scale_colour_manual(values = c(`Burned area` = pf$accent, `Unburned control` = pf$secondary)) +
  scale_x_continuous(breaks = 2019:2026, expand = expansion(add = c(0.3, 1.6))) +
  scale_y_continuous(limits = c(0, 0.68), breaks = seq(0, 0.6, 0.2)) +
  labs(title = "Four years on, the burned area has not recovered",
       subtitle = "Median summer NDVI of the area burned in the Sierra de la Culebra and of an unburned control nearby",
       x = NULL, y = NULL,
       caption = "Source: Sentinel-2 surface reflectance (ESA, Copernicus); Google Earth Engine. Own analysis.") +
  theme_portfolio()
save_portfolio(g_rec, file.path(out_dir, "chart-culebra-recovery.png"), 1800, 1000)

cat("charts written to", out_dir, "\n")
