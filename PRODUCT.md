# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Marc nutzt LeadPilot in seiner Weiterbildung zum Digital Sales Manager und als Portfolio-Demo. In der fiktiven Unternehmensumgebung sind Geschäftsführung und Vertriebsleitung die fachlichen Modellrollen. Die Geschäftsführung nutzt die Kennzahlenübersicht, um die Unternehmensentwicklung einzuschätzen. Die Vertriebsleitung verfolgt Leads, Verkaufschancen und die Entwicklung der Pipeline.

## Product Purpose

LeadPilot Dashboard-CRM macht die Vertriebsarbeit eines fiktiven Unternehmens im Browser nachvollziehbar. Eine Demo gelingt, wenn sie vom Lead oder Deal über die Pipeline bis zur zugehörigen Kennzahl führt und erkennbar bleibt, aus welcher Quelle der Wert stammt.

## Positioning

LeadPilot verbindet operative CRM-Ansichten, Unternehmenskennzahlen und eine reproduzierbare Simulation in derselben Fallstudie. Die historische Basis liefert den gemeinsamen Ausgangspunkt. CRM-Daten zeigen den Stand der jeweiligen Organisation. Simulationsläufe machen modellierte Entwicklungen unter definierten Annahmen nachvollziehbar.

## Operating Context

- Im Executive Dashboard Kennzahlen lesen, Details öffnen und persönliche oder freigegebene Team-Dashboards verwenden.
- In den CRM-Ansichten mit Leads und Kontakten, Unternehmen, Deals und Aktivitäten arbeiten.
- Unternehmens-, Vertriebs- und Finanzinformationen als Kontext für die Fallstudie nutzen und Szenarien wiederholbar durchspielen.

## Capabilities and Constraints

- Der Kennzahlenkatalog unterscheidet historische Basiswerte, CRM-Kennzahlen und Live-Werte. Herkunft, Aktualität und zulässige Darstellungen richten sich nach der jeweiligen Quelle.
- CRM-Zugriff und Anwendungsrollen sind an die Organisation gebunden. Teams dienen innerhalb der Organisation als Freigabe- und Empfängerkreise.
- Die historische Datenbasis bleibt fest. Simulationswerte und Szenarioannahmen werden getrennt geführt.
- Änderungen an Simulations-Engine, Datenmodell oder Datenzugriff folgen den Schutzbereichen und Aufträgen des Repositories.

## Brand Commitments

- Der Name der Anwendung lautet LeadPilot Dashboard-CRM. Die Oberfläche und der fachliche Kontext sind deutschsprachig. Etablierte Bezeichnungen wie Executive Dashboard und Deal Pipeline gehören zur bestehenden Navigation.

## Evidence on Hand

- [LeadPilot-Faktenblatt](docs/LeadPilot_Faktenblatt_v1.2.md) für die fiktive Unternehmensbasis und ihre historischen Werte.
- [Kennzahlenkatalog](docs/dashboard/KPI_CATALOG.md) für Definitionen und Datenquellen sowie [Architekturentscheidungen](ARCHITECTURE_DECISIONS.md) für die Einordnung der Datenebenen und die Reproduzierbarkeit der Simulation.
- [Dashboard-Vorschau](dashboard-vorschau.html) als lokaler Einstieg für Demonstration und Prüfung unabhängig von der regulären App.

## Product Principles

1. Herkunft und Stand einer Kennzahl müssen beim Lesen verständlich sein.
2. Die Demo soll zeigen, welchen Bezug eine Kennzahl zur konkreten Vertriebsarbeit hat.
3. Szenarien sollen mit denselben Eingaben und Annahmen wiederholbar sein.
4. Persönliche Gestaltung und Team-Freigaben folgen den Rechten der jeweiligen Organisation.

## Accessibility & Inclusion

Tastaturbedienung, Screenreader-Unterstützung und gute Lesbarkeit sind dokumentierte Ziele. [Die Barrierefreiheitsdokumentation](ACCESSIBILITY.md) nennt WCAG 2.2 AA als Orientierung und hält den Stand der formalen Prüfung fest.
