# Using Neutron

Install first: see the [README](../README.md#install).

## Screens

| Width | Top bar | Left menu |
| --- | --- | --- |
| 1025px and more | Modules, with help, search and user at the right | Column, open or reduced to icons (the choice is kept) |
| 1024px and less | Menu button, current module, **Modules** button, search and user | Drawer over the page, closed on each page |

Tabs show the current one, and a **Tabs** button that lists them all from the bottom, from 1024px down.

Forms have one label and its field per line from 1200px down, and the label above the field from 600px down.

## Colors

The defaults are in `lib/neutron.lib.php`. To replace one, add the constant `NEUTRON_COLOR_<NAME>` with a
hexadecimal value in *Setup > Other setup*, for example `NEUTRON_COLOR_ACCENT` = `#0f766e`.

*Setup > Display > Theme* shows the Neutron colors as defaults. Its color fields belong to the themes of Dolibarr:
use the constants to change Neutron.

## Theme folder in Dolibarr

When enabled, Neutron creates `htdocs/theme/neutron/theme_vars.inc.php`, which widgets and charts read there, and
removes it when disabled. The web server must be allowed to write in `htdocs/theme/`. The theme list shows "neutron"
twice; both are the same theme. After an upgrade that replaces `htdocs/`, disable and enable the module.

## Translations

The texts are in `langs/<language>/neutron.lang`. English and French are provided; other languages show English.

## Known limits

- Dark mode follows the setting Setup - Display - Theme ("always" or the system theme); the editor text area stays white.
- On a computer screen with many modules, the top bar can take two lines.
- The module number (513900) is not reserved yet.
- The browser does not keep the stylesheet in cache while the theme is being built.
