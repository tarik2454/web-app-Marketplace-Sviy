# Account records API contract

This document defines the frontend contract for current-user purchases, sales,
and reviews. Every route is scoped to the authenticated principal on the server;
the client never sends an owner or user ID. All calls use the shared authenticated
`API` instance.

## List requests

| Purpose   | Request                    |
| --------- | -------------------------- |
| Purchases | `GET /api/orders/mine/`    |
| Sales     | `GET /api/orders/selling/` |
| Reviews   | `GET /api/reviews/mine/`   |

Lists accept `page` (1-based), `page_size`, optional `search`, `ordering`, and
`status` filters. Reviews additionally accept `direction=written|received`;
omitting the direction returns both. A list response is either an array (the frontend filters, sorts,
and paginates it) or `{ "count": number, "next": string|null,
"previous": string|null, "results": [...] }` (the server has applied the
requested page and filters). IDs are unique within each result set.

## Order records

Purchase and sale records use the same shape. Required fields are `id` and
`status`; the remaining fields may be omitted when unavailable:

```json
{
  "id": 1042,
  "number": "1042",
  "status": "inprogress",
  "created_at": "2026-12-03T10:20:00Z",
  "total": 450,
  "currency": "₴",
  "payment_method": "Оплата під час отримання",
  "delivery": {
    "method": "Нова Пошта",
    "city": "Львів",
    "warehouse": "Відділення 25"
  },
  "comment": "Зателефонувати перед доставкою",
  "buyer": {
    "name": "Ім'я",
    "phone": "+380...",
    "email": "buyer@example.test"
  },
  "seller": { "name": "Ім'я", "location": "Львів", "phone": "+380..." },
  "items": [
    {
      "id": 81,
      "advert_id": 204,
      "name": "Товар",
      "quantity": 2,
      "unit_price": 225,
      "total": 450,
      "image_url": "https://example.test/item.jpg"
    }
  ]
}
```

The frontend displays only values returned by the server. Missing details are
shown as unavailable; they are not populated from demo contact data or local
status mutations.

## Mutations

- `POST /api/orders/{id}/cancel/` cancels a purchase. It may return `204 No
Content` or a record containing the same `id` and `status: "canceled"`.
- `PATCH /api/orders/{id}/status/` accepts `{ "status": string }` and must
  return the same `id` and the confirmed new `status`.
- `POST /api/reviews/` accepts `{ "order_id": id, "item_id": id,
"rating": 1..5, "comment": string }` and returns a review record.
- `DELETE /api/reviews/{id}/` confirms deletion with any successful 2xx
  response. If a body is returned, its `id` must match the requested ID.

Review records have `id`, `direction` (`written` or `received`), `rating`
(0..5), and optional `created_at`, `comment`, `status`, `can_delete`,
`product: { id, name, image_url }`, and `author: { name, email, phone }`.
Only records with `can_delete: true` expose the delete action.

Mutation controls require user confirmation where the action changes or removes
a record. The UI updates a record only after the mutation request succeeds and
its response satisfies this contract; request or response errors remain visible
and do not claim that the change occurred.
