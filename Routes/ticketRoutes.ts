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

/**
 * @openapi
 *  /ticket:
 *   get:
 *     summary: Get all tickets of user
 *     tags: [Authentication]
 *     security:
 *        - bearerAuth : []
 *     responses:
 *       200:
 *         description: Retrieved Successfully
 */

router.get("/", requirePermission("ticket_view"), (req, res, next) =>
  getTicketDetails(req, res).catch(next),
);

/**
 * @openapi
 * /ticket:
 *   post:
 *     summary: Create new ticket
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [PENDING, COMPLETED]
 *                 default: PENDING
 *                 description: Current status of the ticket
 *               priority:
 *                 type: string
 *                 enum: [LOW, MEDIUM, HIGH]
 *                 default: MEDIUM
 *     responses:
 *       201:
 *         description: Created new ticket successfully
 *       422:
 *         description: Invalid ticket entry
 */
router.post("/", requirePermission("ticket_create"), (req, res, next) =>
  enterTicket(req, res).catch(next),
);

/**
 *  @openapi
 * /ticket/{ticketId}:
 *   get:
 *     summary: Get a specific ticket
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: ticketId
 *         in: path
 *         required: true
 *         description: unique id of the ticket
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Retrieved Successfully
 */
router.get("/:ticketId", requirePermission("ticket_view"), (req, res, next) =>
  getSpecificTicketInformation(req, res).catch(next),
);

/**
 * @openapi
 * /ticket/{ticketId}:
 *   patch:
 *     summary: update status or assignee
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: ticketId
 *         in: path
 *         required: true
 *         description: unique id of the ticket
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, COMPLETED]
 *                 default: COMPLETED
 *               assignee:
 *                 type: number
 *                 default: -1
 *                 description: The foreign key references Id of the user table
 *             anyOf:
 *               - required: [status]
 *               - required: [assignee]
 *     responses:
 *       200:
 *         description: Updated successfully
 */

router.patch(
  "/:ticketId",
  requirePermission("update_ticket"),
  (req, res, next) => statusUpdateController(req, res).catch(next),
);

/**
 * @openapi
 *   /ticket/{ticketId}:
 *   delete:
 *     summary: delete ticket by ticketId
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: ticketId
 *         in: path
 *         required: true
 *         description: unique id of the ticket
 *         schema:
 *           type: string
 *     responses:
 *       202:
 *         description: Deleted Successfully
 */

router.delete(
  "/:ticketId",
  requirePermission("ticket_delete"),
  (req, res, next) => deleteTicketController(req, res).catch(next),
);

export default router;
