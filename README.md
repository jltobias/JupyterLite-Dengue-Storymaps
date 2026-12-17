# Dengue StoryMaps

![Atlas cover showing a striped mosquito engraved in cream on a deep teal illustrative world map.](assets/dengue-atlas.png)

**[Open the historical dengue StoryMap →](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/)**

In 1779, a physician in Batavia described an outbreak of fever and joint pain. Was it dengue? The opening stop lets readers compare the traditional account with a historian’s case for chikungunya. Sixteen stops trace how the evidence changed, from physicians’ narratives and municipal death records to hospital investigations and WHO surveillance for 2024. [Batavia in 1779](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=batavia-1779) · [Athens in 1927–1928](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=athens-1927) · [Global reporting in 2024](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=world-2024)

## Explore the atlas

| Experience | What opens |
| --- | --- |
| [StoryMap and timeline](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/) | Choose a year, a map marker, or a place to read the account and the evidence behind it. Each stop has a shareable address. |
| [Jupyter Book](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/book/) | Read the historical accounts in sequence and learn how to interpret retrospective diagnoses and surveillance counts. |
| [JupyterLite Lab](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/lite/lab/index.html?path=Explore_Dengue_History.ipynb) | Run the atlas notebook in your browser. Wait for the Python (Pyodide) kernel, then choose **Run → Run All Cells**. The first launch downloads the runtime. |
| [2D maps](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/explorer/?view=map) | Pan and zoom a world map of the locations in the historical record. |
| [3D maps](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/explorer/?view=relief) | Tilt and rotate a map whose stems measure elapsed years since 1779. |
| [Globes](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/explorer/?view=globe) | Turn the globe to a stop and follow its sources. |
| [Data visualizations](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/explorer/?view=charts) | Compare annual reported cases in three U.S. territories, or count the stops in the collection by region or period. |
| [Videos](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#tab=videos) · [Images](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#tab=images) | Watch an original chart film, visit two WHO recordings, and browse credited public-domain CDC photographs. |

## Data sources and attributions

**Historical record.** The [outbreak dataset](data/outbreaks.json) contains the project’s original summaries, date ranges, broad regions, evidence qualifications and citations. Each geographic point is a rounded reference location for a place named in the source. The global stop opens an overview. Modern boundaries provide orientation across the timeline. The selection reflects which events have accessible documentary evidence. Use the [literature review and bibliography](REFERENCES.md) for the search method, source editions, diagnostic uncertainties and gaps in coverage.

| Stop and location | Sources used for the account |
| --- | --- |
| [1779 · Batavia (Jakarta), Indonesia](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=batavia-1779) | [Kuno (2015)](https://doi.org/10.1371/journal.pntd.0004101) · [Gubler (1998)](https://pmc.ncbi.nlm.nih.gov/articles/PMC88892/) · [Bonifay et al. (2025)](https://doi.org/10.1371/journal.pntd.0013551) |
| [1780 · Philadelphia, United States](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=philadelphia-1780) | [Rush (1805 edition)](https://www.gutenberg.org/files/58859/58859-h/58859-h.htm#Page_115) · [Packard (2016)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4948936/) · [Bonifay et al. (2025)](https://doi.org/10.1371/journal.pntd.0013551) |
| [1897 · Charters Towers, Australia](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=queensland-1897) | [Aaskov & Shanks (2024)](https://doi.org/10.1111/imj.16307) · [Kuno (2009)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2668235/) |
| [1927–1928 · Athens and Piraeus, Greece](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=athens-1927) | [Louis (2012)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3310089/) · [Halstead & Papaevangelou (1980)](https://pubmed.ncbi.nlm.nih.gov/6996504/) · [Rosen (1986)](https://pubmed.ncbi.nlm.nih.gov/3518510/) |
| [1942–1945 · Nagasaki and western Japan](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=japan-1942) | [Hotta (1953)](https://pubmed.ncbi.nlm.nih.gov/13053605/) · [Japan NIID (2000)](https://idsc.niid.go.jp/iasr/21/244/tpc244.html) |
| [1953–1954 · Manila, Philippines](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=manila-1953) | [Gubler (1998)](https://pmc.ncbi.nlm.nih.gov/articles/PMC88892/) · [Hammon et al. (1960)](https://pubmed.ncbi.nlm.nih.gov/14399343/) · [Kuno (2009)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2668235/) |
| [1958 · Bangkok, Thailand](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=bangkok-1958) | [Jatanasen (1966)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2476201/) · [Hammon et al. (1960)](https://pubmed.ncbi.nlm.nih.gov/14399343/) |
| [1981 · Cuba](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=cuba-1981) | [Kouri et al. (1989)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2491263/) · [Guzmán Tirado (2012)](https://pubmed.ncbi.nlm.nih.gov/23444620/) |
| [1986 · Nova Iguaçu, Brazil](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=rio-1986) | [Schatzmayr et al. (1986)](https://pubmed.ncbi.nlm.nih.gov/3587006/) · [Nogueira et al. (1988)](https://pubmed.ncbi.nlm.nih.gov/2593823/) |
| [1996 · Delhi, India](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=delhi-1996) | [Anuradha et al. (1998)](https://pubmed.ncbi.nlm.nih.gov/10437946/) · [Dar et al. (1999)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2627747/) |
| [2009 · Santiago and neighbouring islands, Cabo Verde](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=cabo-verde-2009) | [WHO (30 Oct 2009)](https://www.who.int/emergencies/disease-outbreak-news/item/2009_10_30a-en) · [Amarasinghe et al. (2011)](https://wwwnc.cdc.gov/eid/article/17/8/10-1515_article) |
| [2012 · Madeira, Portugal](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=madeira-2012) | [Sousa et al. (2012)](https://pubmed.ncbi.nlm.nih.gov/23231893/) |
| [2013 · Honiara, Solomon Islands](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=honiara-2013) | [Nogareda et al. (2013)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3853998/) |
| [2023 · Dhaka and all eight divisions, Bangladesh](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=bangladesh-2023) | [WHO (11 Aug 2023)](https://www.who.int/emergencies/disease-outbreak-news/item/2023-DON481) · [Hossain et al. (2025)](https://doi.org/10.1002/hsr2.70852) |
| [2023 · Ouagadougou and national surveillance, Burkina Faso](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=burkina-faso-2023) | [WHO (21 Dec 2023)](https://www.who.int/emergencies/disease-outbreak-news/item/2023-DON498) · [Lompo et al. (2026)](https://pubmed.ncbi.nlm.nih.gov/42182930/) |
| [2024 · Worldwide](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/#stop=world-2024) | [WHO (2024 annual figures)](https://www.who.int/publications/i/item/who-wer10052-665-678) |

**Annual surveillance series.** The [territory CSV](data/territories.csv) transcribes the 33 annual case counts in Table 1 of Paz-Bailey G, Adams L, Wong JM, Poehling KA, Chen WH, McNally V, Atmar RL, and Waterman SH (2021), *Dengue Vaccine: Recommendations of the Advisory Committee on Immunization Practices, United States, 2021*. CDC, *MMWR Recommendations and Reports*, 70(6), 1–16. The source is ArboNET. Years span 2010–2020 and figures preserve the publication’s 2021 snapshot. A zero is a published count of zero reported cases. Counts depend on detection and reporting. [Original table](https://www.cdc.gov/mmwr/volumes/70/rr/rr7006a1.htm#T1_down) · [DOI](https://doi.org/10.15585/mmwr.rr7006a1)

**Geography.** Tom Patterson, Nathaniel Vaughn Kelso and the Natural Earth contributors, *1:110m Admin 0 – Countries*, version 5.1.1. The atlas rasterizes this public-domain geometry from the Malaria StoryMaps collection and adds a graticule. The 2D, 3D and globe explorers all use the same local basemap. [Source geometry](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.1/geojson/ne_110m_admin_0_countries.geojson) · [Malaria StoryMaps](https://github.com/jltobias/JupyterLite-Malaria-StoryMaps) · [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/)

## Images, video and reuse

The contributors dedicate their rights in the code, writing, curated records, notebooks, cover illustration and chart film to the public domain under **CC0 1.0 Universal**. External publications and WHO recordings are linked at their publishers, where their own terms apply. The generated Book and Lab include separately licensed software. [Project dedication](LICENSE) · [CC0 deed](https://creativecommons.org/publicdomain/zero/1.0/) · [Book notices](book/_static/notices/) · [Lab notices](https://jltobias.github.io/JupyterLite-Dengue-Storymaps/lite/build/third-party-licenses.json)

| Asset | Credit and source |
| --- | --- |
| [Cover illustration](assets/dengue-atlas.png) | Original conceptual artwork generated with OpenAI ImageGen for Dengue StoryMaps, December 2026. The mosquito and engraved map are illustrative. [Generation prompt](assets/cover-prompt.txt) |
| [Mosquito-control campaign, Miami, 1965](assets/cdc-2599.jpg) | CDC, Public Health Image Library, photograph 2599, public domain. [Free CDC source](https://wwwn.cdc.gov/phil/Details.aspx?pid=2599) |
| [Female *Aedes aegypti*, 2006](assets/cdc-9261.jpg) | James Gathany, CDC. Content providers CDC and Frank Hadley Collins, University of Notre Dame. PHIL photograph 9261, public domain. [Free CDC source](https://wwwn.cdc.gov/phil/Details.aspx?pid=9261) |
| [Three peaks in the dengue record](assets/three-peaks.webm) | Dengue StoryMaps, original silent chart film, 2026. The accompanying transcript appears in the Videos tab. [Paz-Bailey et al., Table 1](https://www.cdc.gov/mmwr/volumes/70/rr/rr7006a1.htm#T1_down) |
| Linked video interviews and panel | World Health Organization. [*Science in 5*, episode 115, 27 March 2024](https://www.who.int/podcasts/series/science-in-5/episode--115---dengue-fever) · [*EPI-WIN: Dengue, current epidemiological situation and response*, 13 June 2024](https://www.who.int/news-room/events/detail/2024/06/13/default-calendar/dengue--current-epidemiological-situation-and-response) |

## Build a local copy

Use Python 3.13 in a virtual environment with its scripts on your path. From the repository root, run:

```sh
python -m pip install -r requirements.txt
python scripts/build_site.py
python -m http.server 8000 --directory _site
```

Open [the local atlas](http://localhost:8000/). The [Pages workflow](.github/workflows/pages.yml) builds the story, Book and Lab together from the same data on pushes to `main`.

The timeline, linked evidence, and companion notebooks follow the approach used in the [Polio](https://github.com/jltobias/JupyterLite-Polio-StoryMaps), [Malaria](https://github.com/jltobias/JupyterLite-Malaria-StoryMaps) and [Ebola](https://github.com/jltobias/JupyterLite-Ebola-1976-2026-StoryMaps) atlases.
