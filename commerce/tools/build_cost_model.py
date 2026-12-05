#!/usr/bin/env python3
"""Erzeugt commerce/cost-model.csv aus fest dokumentierten Lulu-Werten (Abruf 05.12.2026).

Formeln (Quelle: Lulu Creator Revenue Guide + priceMap-API):
  Lulu Bookstore:  creator_revenue = 0.80 * (list_price - print_cost)
  Lulu Direct:     creator_revenue = list_price - print_cost - fulfillment_fee - payment_fee
                   (payment_fee = ANNAHME, Shopify/Stripe-artig 2.9 % + 0.30; nicht verifiziert)
Kaeufer-Gesamtpreis = list_price + Versand (+ Steuer, Hoehe offen -> separat ausgewiesen).
Bei neuer Seitenzahl: PRINT_COST anpassen (Lulu-Kalkulator) und Skript erneut ausfuehren.
"""
import csv, sys

PAGES = 160
PRINT = {  # 7x10 Casewrap matt, 60# Creme, Abruf 05.12.2026, 160 Seiten (final, product-facts r2)
    "STD_BW": {"USD": 17.14, "EUR": 13.59, "GBP": 13.51},
    "PRE_BW": {"USD": 19.06, "EUR": 15.75, "GBP": 15.83},  # LIVE seit 05.12.2026 (Lulu-Projektseite)
}
FULFILLMENT = {"USD": 1.75, "EUR": 1.75, "GBP": 1.55}  # Lulu Direct, pro Bestellung
SHIP_MAIL = {"US": ("USD", 5.69, "12-15d"), "DE": ("EUR", 6.19, "13-17d"), "GB": ("GBP", 4.04, "7-9d")}
SHIP_PRIORITY = {"US": 14.74, "DE": 12.67, "GB": 5.04}
VAT_BOOKS = {"US": None, "DE": 0.07, "GB": 0.0}  # DE 7 % ermaessigt fuer Buecher, UK 0 %: ANNAHME, s. legal-tax-checklist
# Lulu-Hilfe "Sales Tax and VAT": EU/UK-Verkaeufe enthalten die USt bereits (inkl.); Spalten "_if_on_top" sind damit
# fuer den Bookstore nur noch Worst-Case. Live: PRE_BW, 39.95 USD / 34.95 EUR / 29.99 GBP.
PRICES = {"US": [29.95, 34.95, 39.95, 49.95], "DE": [29.95, 34.95, 39.95, 44.95], "GB": [24.99, 29.99, 34.99, 39.99]}
PAY_PCT, PAY_FIX = 0.029, 0.30

w = csv.writer(sys.stdout)
w.writerow(["pages", "market", "currency", "ink", "list_price", "print_cost", "channel",
            "lulu_share", "fulfillment_fee", "payment_fee_assumed", "creator_revenue_pre_tax",
            "margin_pct_of_list", "ship_mail", "ship_mail_days", "ship_priority",
            "buyer_total_mail_excl_tax", "buyer_vat_if_added_on_top", "buyer_total_mail_incl_vat_if_on_top",
            "orders_to_recover_one_proof"])
for m, prices in PRICES.items():
    cur, ship, days = SHIP_MAIL[m]
    for ink, pc in PRINT.items():
        p = pc[cur]
        for lp in prices:
            gp = lp - p
            vat = VAT_BOOKS[m]
            vat_amt = "" if vat is None else round(lp * vat, 2)
            total = round(lp + ship, 2)
            total_vat = "" if vat is None else round(lp * (1 + vat) + ship * (1 + vat), 2)
            proof = p + ship
            # Bookstore
            rev_b = round(0.8 * gp, 2)
            w.writerow([PAGES, m, cur, ink, lp, p, "LULU_BOOKSTORE", round(0.2 * gp, 2), 0, 0, rev_b,
                        round(rev_b / lp * 100, 1), ship, days, SHIP_PRIORITY[m], total, vat_amt, total_vat,
                        round(proof / rev_b, 2) if rev_b > 0 else "n/a"])
            # Direct (eigener Shop) - Kaeufer zahlt Versand separat; Steuern traegt der Haendler (Emfau)
            pay = round(PAY_PCT * (lp + ship) + PAY_FIX, 2)
            rev_d = round(gp - FULFILLMENT[cur] - pay, 2)
            w.writerow([PAGES, m, cur, ink, lp, p, "LULU_DIRECT_OWN_SHOP", 0, FULFILLMENT[cur], pay, rev_d,
                        round(rev_d / lp * 100, 1), ship, days, SHIP_PRIORITY[m], total, vat_amt, total_vat,
                        round(proof / rev_d, 2) if rev_d > 0 else "n/a"])
