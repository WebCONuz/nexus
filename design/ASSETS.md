# NEXUS — Image assets

All imagery in the Figma file comes from Wikimedia Commons (NASA, ESA, ESO, STScI archives). The fictional names are ours; the pictures are real astronomy imagery and artist impressions used as stand-ins.

**Licences.** *Public domain* files can be used freely. *CC BY* files need visible credit: add a short "Image credits" line in the footer or an `/credits` page, using the credit text below.

**Swapping for your own renders.** In Figma every image layer is named `Render — …`, `Artwork`, `Cover` or `Thumbnail`. Replace by key, keeping the aspect ratio and the crop described in *Crop notes*.

| Key | Used for | Commons file | Original size | Licence | Credit |
|---|---|---|---|---|---|
| `hero2` | Aetherion Prime — main hero planet (Landing hero, Universe selected, Planet Detail, System III, cards) | [HD 85512 b (Artists's impression).jpg](https://commons.wikimedia.org/wiki/File:HD_85512_b_%28Artists%27s_impression%29.jpg) | 5000×3333 | CC BY 4.0 | ESO/M. Kornmesser |
| `aeth` | AETHERION galaxy (Universe, Galaxy Detail, galaxy cards, thumbnails) | [Webb Inspects the Heart of the Phantom Galaxy.jpg](https://commons.wikimedia.org/wiki/File:Webb_Inspects_the_Heart_of_the_Phantom_Galaxy.jpg) | 1977×1130 | CC BY 2.0 | NASA's James Webb Space Telescope |
| `vel` | VELORIS galaxy / Kaelith Nebula | [Orion Nebula - Hubble 2006 mosaic.jpg](https://commons.wikimedia.org/wiki/File:Orion_Nebula_-_Hubble_2006_mosaic.jpg) | 6000×6000 | Public domain | NASA, ESA, M. Robberto (STScI/ESA) and the Hubble Orion Treasury Project Team |
| `umb` | UMBRA galaxy | [Pillars of Creation (NIRCam Image).jpg](https://commons.wikimedia.org/wiki/File:Pillars_of_Creation_%28NIRCam_Image%29.jpg) | 8423×14589 | Public domain | NASA, ESA, CSA, STScI; processing: Joseph DePasquale |
| `unk` | UNKNOWN galaxy | [NASA-HS201427a-HubbleUltraDeepField2014-20140603.jpg](https://commons.wikimedia.org/wiki/File:NASA-HS201427a-HubbleUltraDeepField2014-20140603.jpg) | 2300×2100 | Public domain | NASA, ESA, H. Teplitz, M. Rafelski, A. Koekemoer et al. |
| `cliffs` | First Signal backdrop, Explore header, Codex 'The Aether' cover | [NASA’s Webb Reveals Cosmic Cliffs, Glittering Landscape of Star Birth.jpg](https://commons.wikimedia.org/wiki/File:NASA%E2%80%99s_Webb_Reveals_Cosmic_Cliffs%2C_Glittering_Landscape_of_Star_Birth.jpg) | 14575×8441 | Public domain | NASA, ESA, CSA, STScI |
| `bh` | The Hollow Eye (anomaly) | [Black Hole Desktop & Phone Wallpapers (SVS14146 - BH accretion disk viz desktop).png](https://commons.wikimedia.org/wiki/File:Black_Hole_Desktop_%26_Phone_Wallpapers_%28SVS14146_-_BH_accretion_disk_viz_desktop%29.png) | 1920×1080 | Public domain | NASA's Scientific Visualization Studio |
| `oum` | The Vey Shard (artifact), Landing bento | [Artist’s impression of the interstellar asteroid `Oumuamua.jpg](https://commons.wikimedia.org/wiki/File:Artist%E2%80%99s_impression_of_the_interstellar_asteroid_%60Oumuamua.jpg) | 6152×4480 | CC BY 4.0 | ESA/Hubble, NASA, ESO, M. Kornmesser |
| `crescent` | Cinder Reach (planet), Lyra-Vane II | [Artist’s impression of the exoplanet WASP-19b.jpg](https://commons.wikimedia.org/wiki/File:Artist%E2%80%99s_impression_of_the_exoplanet_WASP-19b.jpg) | 8000×4680 | CC BY 4.0 | ESO/M. Kornmesser |
| `neptune` | Thalassa-4, Final CTA horizon, avatar | [Neptune Full.jpg](https://commons.wikimedia.org/wiki/File:Neptune_Full.jpg) | 2200×2200 | Public domain | NASA |
| `venus` | Seraph-9 (violet-tinted), moon Ilos (desaturated) | [Venus as captured by Mariner 10 (cropped).jpg](https://commons.wikimedia.org/wiki/File:Venus_as_captured_by_Mariner_10_%28cropped%29.jpg) | 2096×2102 | Public domain | NASA |
| `ring` | Halo of Sirel (anomaly), Codex header | [Southern Ring Nebula by Webb Telescope (2022).jpg](https://commons.wikimedia.org/wiki/File:Southern_Ring_Nebula_by_Webb_Telescope_%282022%29.jpg) | 4833×4501 | Public domain | NASA, ESA, CSA, STScI |
| `cartwheel` | Wheel of Oran (anomaly) | [Cartwheel Galaxy (NIRCam and MIRI Composite Image) (weic2211a).jpeg](https://commons.wikimedia.org/wiki/File:Cartwheel_Galaxy_%28NIRCam_and_MIRI_Composite_Image%29_%28weic2211a%29.jpeg) | 4685×4312 | Public domain | NASA, ESA, CSA, STScI |
| `milky` | Profile cover | [ESO - Milky Way.jpg](https://commons.wikimedia.org/wiki/File:ESO_-_Milky_Way.jpg) | 6000×3000 | CC BY 4.0 | ESO/S. Brunier |
| `hero` | Ringed planet 'Halcyon' (Lyra-Vane VI) — first hero concept, now only in system view | [PIA17172 Saturn eclipse mosaic bright crop (cropped).jpg](https://commons.wikimedia.org/wiki/File:PIA17172_Saturn_eclipse_mosaic_bright_crop_%28cropped%29.jpg) | 4984×2806 | Public domain | NASA / JPL-Caltech / Space Science Institute |

## Crop notes for code

- **`hero2`, the planet disc**: the planet centre sits at about 50% × 49% of the image, and its radius is about 21% of the image width. To show it as a circle of diameter *d*, scale the image to a width of *d* / 0.42 and centre it on the disc. In 3D it can serve as the albedo texture reference; the real scene should use a sphere with a cloud layer and a fresnel atmosphere.
- **`crescent`**: the lit limb sits on the right ~25% of the frame. Cards anchor the image to the right (`object-position: 85% 50%`).
- **Galaxies (`aeth`, `vel`, `umb`, `unk`)**: on the 3D map they are drawn with `mix-blend-mode: screen` plus a radial alpha mask (opaque at the centre, transparent from 45% to 100%), squashed vertically to imply inclination. In R3F, use them as textures on point-cloud / sprite layers.
- **Image filters used in Figma**: the hero planet uses contrast +0.22 and temperature −0.25. Backdrops (`cliffs`, `milky`) use exposure −0.3…−0.55 and temperature −0.3. Bake these in when you export, or reproduce them with CSS `filter`.

## Export recommendations

- Export WebP/AVIF at 2× the largest displayed size: hero planet 2400 px, galaxy textures 2048 px, cards 800 px, thumbnails 160 px.
- Lazy-load everything below the fold. Preload only `hero2` (LCP).
