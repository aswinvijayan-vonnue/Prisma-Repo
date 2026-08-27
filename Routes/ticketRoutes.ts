import express from "express";
import {
  getTicketDetails,
  enterTicket,
  getSpecificTicketInformation,
  statusUpdateController,
  deleteTicketController,
} from "../Controller/ticketsEndpointHandler.js";
import { requireAuth } from "../Middlewares/auth.middlware.js";
const router = express.Router();
router.use(requireAuth);

router.get("/", (req, res, next) => getTicketDetails(req, res).catch(next));
router.post("/", (req, res, next) => enterTicket(req, res).catch(next));

router.get("/:ticketId", (req, res, next) =>
  getSpecificTicketInformation(req, res).catch(next),
);

router.patch("/:ticketId", (req, res, next) =>
  statusUpdateController(req, res).catch(next),
);

router.delete("/:ticketId", (req, res, next) =>
  deleteTicketController(req, res).catch(next),
);

export default router;
