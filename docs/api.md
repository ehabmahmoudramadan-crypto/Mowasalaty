# Mowasalaty API

Base URL: `http://localhost:4000/api` · JSON · `Authorization: Bearer <token>` for protected routes.
Roles: **P** passenger · **D** driver · **A** admin · public = no token.

## Auth
| Method | Path | Role | Body / notes |
|---|---|---|---|
| POST | /auth/register | public | `{name, phone (01XXXXXXXXX), password}` → `{token, user}` |
| POST | /auth/login | public | `{phone, password}` → `{token, user}` |
| GET | /me | any | current user + balance |

## Public (maps and schedules)
| GET | /routes | routes with stations |
| GET | /routes/:id | one route |
| GET | /live | simulated vehicle positions, occupancy, next station |
| GET | /live/eta?stationId= | upcoming buses and minutes to that station |
| GET | /schedules?routeId= | departures |

## Passenger (P)
| GET | /wallet | balance, card, last 30 transactions |
| POST | /wallet/topup | `{amount}` 10–1000 EGP |
| GET | /card | card last4, frozen flag, balance |
| POST | /card/freeze | toggles freeze |
| POST | /trips/pay | `{vehicleId}` → deducts fare, creates trip + notification |
| GET | /trips | trip history |
| GET | /notifications | list · POST /notifications/read marks all read |

## Driver (D)
| GET | /driver/me | vehicle, route, stations, today stats, active run |
| POST | /driver/run/start | starts a trip (409 if one is active) |
| POST | /driver/run/end | ends trip → `{durationMin, passengers, revenue}` |

## Admin (A)
| GET | /admin/overview | KPIs, hourly trips, fleet |
| GET | /admin/passengers · /admin/drivers · /admin/vehicles | tables |
| GET | /admin/payments | today totals + ledger |
| GET | /admin/reports | 7-day revenue, per-route totals |

Errors: `{ "error": "message" }` with 400 / 401 / 402 / 403 / 404 / 409.
