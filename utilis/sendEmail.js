import sg from "@sendgrid/mail";
import sgMail from "@sendgrid/mail";
import { error } from "console";

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export const sendgrid = ({ to, subject, html }) => {
    try {
        sgMail.send({
            to,
            from: process.env.SENDGRID_FROM,
            subject,
            html,
        });
    } catch (err) {
        logger.error(`Sending mail failed! ${err.message}`)
        throw new Error(`Sending mail failed! ${err.message}`);
    }
}