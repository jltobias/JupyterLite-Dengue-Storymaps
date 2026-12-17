"""Build the dengue StoryMap, reading guide and browser lab for GitHub Pages."""

from importlib.metadata import distribution
import json
from pathlib import Path
import shutil
import subprocess
from uuid import uuid4

from jupyter_core.paths import jupyter_path


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "_site"
NOTEBOOK = "Explore_Dengue_History.ipynb"


def build_book(work, site):
    subprocess.run(["jupyter-book", "build", "-W", str(ROOT / "book"),
                    "--path-output", str(work)], check=True)
    shutil.copytree(work / "_build" / "html", site / "book")
    notices = site / "book" / "_static" / "notices"
    for name in ("jupyter-book", "sphinx", "sphinx-book-theme", "pydata-sphinx-theme",
                 "sphinx-copybutton", "sphinx-design", "sphinx-thebe", "sphinx-togglebutton", "myst-nb"):
        package = distribution(name)
        for path in package.files or ():
            if path.name.lower().startswith(("license", "copying")):
                target = notices / name / path.name
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(package.locate_file(path), target)


def build_lite(work, site):
    project = work / "lab"
    files = project / "files"
    (files / "data").mkdir(parents=True)
    shutil.copy2(ROOT / "notebooks" / NOTEBOOK, files)
    shutil.copy2(ROOT / "data" / "outbreaks.json", files / "data")
    shutil.copy2(ROOT / "data" / "territories.csv", files / "data")
    shutil.copy2(ROOT / "REFERENCES.md", files)
    shutil.copy2(ROOT / "LICENSE", files)

    # Select the Python runtime explicitly so local Jupyter extensions cannot
    # introduce additional kernels or dependencies into the published lab.
    extensions = jupyter_path("labextensions", "@jupyterlite", "pyodide-kernel-extension")
    kernel = next(Path(path) for path in extensions if (Path(path) / "package.json").is_file())
    config = {"LiteBuildConfig": {"federated_extensions": [str(kernel)]}}
    (project / "jupyter_lite_config.json").write_text(json.dumps(config), encoding="utf-8")
    subprocess.run([
        "jupyter", "lite", "build", "--lite-dir", str(project),
        "--output-dir", str(site / "lite"), "--apps", "lab", "--ignore-sys-prefix",
        "--no-sourcemaps", "--disable-addons", "jupyterlite-xeus",
    ], cwd=project, check=True)


def main():
    work = ROOT / "_build" / uuid4().hex[:12]
    work.mkdir(parents=True)
    try:
        site = work / "site"
        site.mkdir()
        for directory in ("assets", "data", "explorer"):
            shutil.copytree(ROOT / directory, site / directory)
        for filename in ("index.html", "README.md", "REFERENCES.md", "LICENSE"):
            shutil.copy2(ROOT / filename, site)
        build_book(work, site)
        build_lite(work, site)
        for path in ("book/index.html", "book/historical-record.html", "lite/lab/index.html",
                     f"lite/files/{NOTEBOOK}", "lite/files/data/outbreaks.json",
                     "lite/files/data/territories.csv"):
            if not (site / path).is_file():
                raise RuntimeError(f"Missing build output {path}")
        (site / ".nojekyll").touch()
        if OUTPUT.exists():
            if OUTPUT.is_symlink() or not (OUTPUT / ".nojekyll").is_file():
                raise RuntimeError(f"Expected a generated Pages build at {OUTPUT}")
            shutil.rmtree(OUTPUT)
        site.rename(OUTPUT)
    finally:
        shutil.rmtree(work)
    print(f"Built the site in {OUTPUT}")


if __name__ == "__main__":
    main()
