# Charts for the Earth observation page, English labels.
# Translated from Alexis's own R script (R_figuras_para_practicar.R); same data, colours and sizes.
#
#   Rscript analysis/earth-observation/figures.R <data-dir> <out-dir>
#
# <data-dir> holds the CSVs from the presentation package (assets/data/), which stay out of the repository:
#   marmenor_superficie_cultivo_activo.csv, marmenor_clorofila_mensual.csv, culebra_recuperacion_ndvi.csv
# Then convert to WebP with: python analysis/earth-observation/charts_webp.py <out-dir>

suppressPackageStartupMessages({
  library(readr); library(dplyr); library(tidyr); library(ggplot2); library(scales)
})

args <- commandArgs(trailingOnly = TRUE)
data_dir <- if (length(args) >= 1) args[1] else "assets/data"
out_dir  <- if (length(args) >= 2) args[2] else "figures_R"
dir.create(out_dir, showWarnings = FALSE, recursive = TRUE)
csv <- function(name) read_csv(file.path(data_dir, name), show_col_types = FALSE)

theme_page <- theme_minimal(base_size = 13) +
  theme(panel.grid.minor = element_blank(),
        plot.title = element_text(face = "bold"),
        plot.caption = element_text(colour = "grey40", size = 9),
        legend.position = "bottom")

# Active cropland in the Campo de Cartagena
cropland <- csv("marmenor_superficie_cultivo_activo.csv")
g_crop <- ggplot(cropland, aes(año, ha_cultivo_activo)) +
  geom_col(fill = "#5ab4ac") +
  geom_vline(xintercept = 2020.5, linetype = "dashed") +
  annotate("text", x = 2020.6, y = max(cropland$ha_cultivo_activo), hjust = 0,
           label = "Law 3/2020", size = 3.5) +
  scale_y_continuous(labels = label_number(big.mark = ",")) +
  labs(title = "Active cropland in the Campo de Cartagena",
       subtitle = "Annual 90th-percentile NDVI above 0.5. It follows each year's weather, not only management",
       x = NULL, y = "Hectares") +
  theme_page
ggsave(file.path(out_dir, "chart-active-cropland.png"), g_crop, width = 9, height = 5, dpi = 200, bg = "white")

# Chlorophyll-index anomaly of the Mar Menor
more <- "More chlorophyll than usual"; less <- "Less than usual"
chl <- csv("marmenor_clorofila_mensual.csv") |>
  mutate(date = as.Date(paste0(mes, "-01")),
         sign = factor(if_else(anomalia > 0, more, less), levels = c(more, less)))
g_chl <- ggplot(chl, aes(date, anomalia, fill = sign)) +
  geom_col(width = 25) +
  geom_hline(yintercept = 0) +
  annotate("text", x = as.Date("2019-11-01"), y = 0.062, label = "DANA storm and anoxia\n(autumn 2019)",
           size = 3.2, vjust = 0) +
  scale_fill_manual(values = setNames(c("#238b45", "#2171b5"), c(more, less)), name = NULL) +
  labs(title = "Chlorophyll-index anomaly of the Mar Menor",
       subtitle = "Each month against the mean of the same month (2017–2026)",
       x = NULL, y = "Anomaly (relative index)",
       caption = "Sentinel-2 (ESA, Copernicus). Index (B3+B5)/(B3+B4), relative value.") +
  theme_page
ggsave(file.path(out_dir, "chart-chlorophyll-anomaly.png"), g_chl, width = 10, height = 5, dpi = 180, bg = "white")

# Sierra de la Culebra: recovery against an unburned control
burned <- "Burned area"; control <- "Unburned control"
rec <- csv("culebra_recuperacion_ndvi.csv") |>
  pivot_longer(c(ndvi_quemada, ndvi_control), names_to = "zone", values_to = "ndvi") |>
  mutate(zone = factor(recode(zone, ndvi_quemada = burned, ndvi_control = control), levels = c(control, burned)))
g_rec <- ggplot(rec, aes(año, ndvi, colour = zone)) +
  annotate("rect", xmin = 2021.5, xmax = 2022.5, ymin = -Inf, ymax = Inf, alpha = 0.1, fill = "red") +
  geom_line(linewidth = 1.2) + geom_point(size = 2.5) +
  scale_colour_manual(values = setNames(c("#238b45", "#d94801"), c(control, burned)), name = NULL) +
  labs(title = "Four years on, the burned area has not recovered",
       x = NULL, y = "Summer NDVI (median)") +
  theme_page
ggsave(file.path(out_dir, "chart-culebra-recovery.png"), g_rec, width = 9, height = 5, dpi = 200, bg = "white")
