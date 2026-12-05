/*
# Seed: Products, Images, Documents, Bulk Price Tiers

## Overview
Seeds the product catalogue: 50 published products across all 6 categories
(pipes, fittings, valves, sanitary ware, bathroom fixtures, plumbing accessories)
with their gallery images (inline SVG placeholders), product documents
(datasheets / installation guides) and bulk price tiers. References the fixed
category and brand UUIDs from the earlier seed migration. All inserts are
idempotent (ON CONFLICT DO NOTHING on unique keys).

## Inserted data
- 50 products (skus SUP-CPVC-25 ... CER-PB-001), all status 'published'
- 50 product gallery images (SVG placeholder graphics)
- 30 product documents (datasheets, installation guides)
- 60 bulk price tiers for wholesale quantity discounts
*/

