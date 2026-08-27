import express from "express";
import {
  getTicketDetails,
  enterTicket,
  getSpecificTicketInformation,
  statusUpdateController,
  deleteTicketController,
} from "../Controller/ticketsEndpointHandler.js";
import { requireAuth } from "../Middlewares/auth.middlware.js";
import { requirePermission } from "../Middlewares/permission.middleware.js";
const router = express.Router();
router.use(requireAuth);

router.get("/", requirePermission("ticket_view"), (req, res, next) =>
  getTicketDetails(req, res).catch(next),
);
router.post("/", requirePermission("ticket_create"), (req, res, next) =>
  enterTicket(req, res).catch(next),
);

router.get("/:ticketId", requirePermission("ticket_view"), (req, res, next) =>
  getSpecificTicketInformation(req, res).catch(next),
);

router.patch(
  "/:ticketId",
  requirePermission("update_ticket"),
  (req, res, next) => statusUpdateController(req, res).catch(next),
);

router.delete(
  "/:ticketId",
  requirePermission("ticket_delete"),
  (req, res, next) => deleteTicketController(req, res).catch(next),
);

export default router;
