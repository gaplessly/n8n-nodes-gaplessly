# Changelog

## 0.2.0

The trigger offers three new events: Message Received (a guest's message, with its text; needs the `messages:read` scope), and for table bookings Enquiry Created and Enquiry Updated. Event > Get fetches them too.

Fixed: if a trigger's webhook was already removed in Gaplessly, turning the workflow off and on again now registers a new one instead of keeping the old, dead one.

New icon.

## 0.1.1

First release published from GitHub Actions with npm provenance, and a README with a banner, badges and a scope table. No code changes from 0.1.0.

## 0.1.0

First release: every endpoint of the Gaplessly API v1 for both booking engines (availability, bookings, table status, tables, till checks, walk-ins, guests, organization, services, staff, service periods), and a signed instant trigger for booking, guest and till check events.
