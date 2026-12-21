# One look for every chart on the site: the colours of site/shared/css/tokens.css and the
# site fonts (Anybody for the title only, Literata for everything else). Azeret Mono is not used in
# charts: its wide commas and points make "65,105" and "0.6" hard to read at chart sizes.
#
#   source("analysis/_shared/theme_portfolio.R")
#   ggplot(...) + theme_portfolio()
#   save_portfolio(plot, "chart.png", 1800, 1000)
#
# Fonts: run  python analysis/_shared/get_fonts.py  once (writes analysis/_shared/fonts/*.ttf).
# Rules: English text; the title states the conclusion; source at the bottom; no grid that the
# reader does not need; label the series on the chart instead of using a legend.

suppressPackageStartupMessages({ library(ggplot2); library(systemfonts); library(ragg) })

# colours, same names as tokens.css
pf <- list(
  bg        = "#F7F4ED",  # page
  surface   = "#EEE9DF",
  primary   = "#1D3938",  # petrol: main series, titles
  text      = "#26312E",
  muted     = "#55645C",  # axis text, captions (AA on bg)
  accent    = "#A14F35",  # terracotta: the series or value the title is about
  secondary = "#718479",  # sage: context series, never text
  border    = "#D9D7CB"   # grid lines
)

# register the static TTFs under plain family names
local({
  here <- "analysis/_shared"   # scripts run from the repository root
  f <- function(x) normalizePath(file.path(here, "fonts", x), mustWork = TRUE)
  register_font("Portfolio Display", plain = f("Anybody-Condensed-ExtraBold.ttf"))
  register_font("Portfolio Text", plain = f("Literata-Regular.ttf"), bold = f("Literata-SemiBold.ttf"))
})

theme_portfolio <- function(base_size = 13, grid = "y") {
  t <- theme_minimal(base_size = base_size, base_family = "Portfolio Text") +
    theme(
      plot.background  = element_rect(fill = pf$bg, colour = NA),
      panel.background = element_rect(fill = pf$bg, colour = NA),
      text             = element_text(colour = pf$text),
      plot.title       = element_text(family = "Portfolio Display", size = base_size * 1.9, colour = pf$primary,
                                      lineheight = 1.0, margin = margin(b = 4)),
      plot.subtitle    = element_text(size = base_size * 0.95, colour = pf$muted, margin = margin(b = 14)),
      plot.caption     = element_text(size = base_size * 0.72, colour = pf$muted, hjust = 0, margin = margin(t = 12)),
      plot.title.position = "plot", plot.caption.position = "plot",
      axis.text        = element_text(size = base_size * 0.78, colour = pf$muted),
      axis.title       = element_text(size = base_size * 0.8, colour = pf$muted),
      axis.ticks       = element_blank(),
      panel.grid       = element_blank(),
      strip.text       = element_text(size = base_size * 0.9, colour = pf$text, face = "bold", hjust = 0),
      legend.position  = "none",
      plot.margin      = margin(18, 22, 14, 18)
    )
  if (grid %in% c("y", "xy")) t <- t + theme(panel.grid.major.y = element_line(colour = pf$border, linewidth = 0.35))
  if (grid %in% c("x", "xy")) t <- t + theme(panel.grid.major.x = element_line(colour = pf$border, linewidth = 0.35))
  t
}

# text drawn on the chart (direct labels) uses the same fonts; size in points
label_text <- function(..., colour = pf$text, size = 3.6) annotate("text", family = "Portfolio Text", colour = colour, size = size, ...)
label_num  <- function(..., colour = pf$text, size = 3.4) annotate("text", family = "Portfolio Text", colour = colour, size = size, ...)

# exact pixel size, so the image keeps the width and height declared in the page
save_portfolio <- function(plot, file, width_px, height_px, res = 200) {
  agg_png(file, width = width_px, height = height_px, units = "px", res = res, background = pf$bg)
  print(plot)
  invisible(dev.off())
}
