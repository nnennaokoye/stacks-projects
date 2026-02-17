(define-constant ERR-NOT-AUTHORIZED (err u100))
(define-constant ERR-NOT-FOUND (err u101))
(define-constant ERR-SOLD-OUT (err u102))
(define-constant ERR-ALREADY-USED (err u103))
(define-constant ERR-INVALID-PRICE (err u104))

(define-data-var next-event-id uint u1)
(define-data-var next-ticket-id uint u1)

(define-map events
  {event-id: uint}
  {
    organizer: principal,
    name: (string-ascii 64),
    price: uint,
    total-supply: uint,
    remaining: uint
  }
)

(define-map tickets
  {ticket-id: uint}
  {
    event-id: uint,
    owner: principal,
    used: bool
  }
)

(define-read-only (get-event (event-id uint))
  (map-get? events {event-id: event-id})
)

(define-read-only (get-ticket (ticket-id uint))
  (map-get? tickets {ticket-id: ticket-id})
)

(define-public (create-event (name (string-ascii 64)) (price uint) (supply uint))
  (begin
    (asserts! (> supply u0) (err u105))
    (asserts! (>= price u0) ERR-INVALID-PRICE)
    (let ((event-id (var-get next-event-id)))
      (map-set events
        {event-id: event-id}
        {
          organizer: tx-sender,
          name: name,
          price: price,
          total-supply: supply,
          remaining: supply
        }
      )
      (var-set next-event-id (+ event-id u1))
      (ok event-id)
    )
  )
)

(define-public (buy-ticket (event-id uint))
  (match (map-get? events {event-id: event-id})
    event
    (begin
      (asserts! (> (get remaining event) u0) ERR-SOLD-OUT)
      (let ((ticket-id (var-get next-ticket-id))
            (price (get price event))
            (organizer (get organizer event)))
        (if (> price u0)
          (try! (stx-transfer? price tx-sender organizer))
          true
        )
        (map-set tickets
          {ticket-id: ticket-id}
          {event-id: event-id, owner: tx-sender, used: false}
        )
        (map-set events
          {event-id: event-id}
          {
            organizer: organizer,
            name: (get name event),
            price: price,
            total-supply: (get total-supply event),
            remaining: (- (get remaining event) u1)
          }
        )
        (var-set next-ticket-id (+ ticket-id u1))
        (ok ticket-id)
      )
    )
    ERR-NOT-FOUND
  )
)

(define-public (transfer-ticket (ticket-id uint) (to principal))
  (match (map-get? tickets {ticket-id: ticket-id})
    t
    (begin
      (asserts! (is-eq (get owner t) tx-sender) ERR-NOT-AUTHORIZED)
      (asserts! (not (get used t)) ERR-ALREADY-USED)
      (map-set tickets
        {ticket-id: ticket-id}
        {event-id: (get event-id t), owner: to, used: (get used t)}
      )
      (ok true)
    )
    ERR-NOT-FOUND
  )
)

(define-public (check-in (ticket-id uint))
  (match (map-get? tickets {ticket-id: ticket-id})
    t
    (match (map-get? events {event-id: (get event-id t)})
      e
      (begin
        (asserts! (is-eq (get organizer e) tx-sender) ERR-NOT-AUTHORIZED)
        (asserts! (not (get used t)) ERR-ALREADY-USED)
        (map-set tickets
          {ticket-id: ticket-id}
          {event-id: (get event-id t), owner: (get owner t), used: true}
        )
        (ok true)
      )
      ERR-NOT-FOUND
    )
    ERR-NOT-FOUND
  )
)
