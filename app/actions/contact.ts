'use server'

import * as React from 'react'
import { Resend } from 'resend'
import ContactFormEmail from '@/emails/contact-form'
import { render } from '@react-email/components'
import { contactSchema } from '@/lib/validations/contact'
import { contactRateLimit, isRateLimitingConfigured } from '@/lib/ratelimit'
import { verifyHumanRequest } from '@/lib/security/botid'
import { metric } from '@vercel/functions'
import { headers } from 'next/headers'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function submitContactForm(prevState: unknown, formData: FormData) {
    const startedAt = performance.now()
    let outcome = 'error'

    try {
        // 1. BotID Verification
        const botCheck = await verifyHumanRequest()
        if (!botCheck.allowed) {
            outcome = 'bot_blocked'
            return { error: 'Automated submission rejected.', success: false }
        }

        // 2. Rate Limiting
        if (isRateLimitingConfigured) {
            const reqHeaders = await headers()
            const ip = reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1"
            const { success: rateLimitSuccess } = await contactRateLimit.limit(ip)

            if (!rateLimitSuccess) {
                outcome = 'rate_limited'
                return { error: 'Too many requests. Please try again later.', success: false }
            }
        }

        // 3. Validation
        const parsed = contactSchema.safeParse({
            name: formData.get('name'),
            email: formData.get('email'),
            message: formData.get('message'),
        })

        if (!parsed.success) {
            outcome = 'validation_error'
            const errorMessage = parsed.error.issues[0]?.message || 'Invalid form data.'
            return { error: errorMessage, success: false }
        }

        const { name, email, message } = parsed.data

        if (!process.env.RESEND_API_KEY) {
            console.warn('Contact Form Submission (RESEND_API_KEY not set)')
            return { error: 'Email service is not configured.', success: false }
        }

        const fromAddress = process.env.CONTACT_FROM_EMAIL || 'Contact Form <hello@mahmoud.dev>'
        const toAddress = process.env.CONTACT_TO_EMAIL || 'mahmoudteirbusiness@gmail.com'

        // 4. Email Dispatch
        const html = await render(
            React.createElement(ContactFormEmail, { name, email, message }) as React.ReactElement
        )

        const { error } = await resend.emails.send({
            from: fromAddress,
            to: toAddress,
            subject: `New Contact from ${name} (${email})`,
            html,
            replyTo: email,
        })

        if (error) {
            console.error('Resend returned an error:', error)
            return { error: 'Failed to send message. Please try again later.', success: false }
        }

        outcome = 'success'
        return { success: true, error: '' }
    } catch (error) {
        console.error('Failed to send contact email:', error)
        return { error: 'Failed to send message. Please try again later.', success: false }
    } finally {
        metric('contact.submitted', 1, { outcome })
        metric('contact.duration_ms', Math.round(performance.now() - startedAt), { outcome })
    }
}
