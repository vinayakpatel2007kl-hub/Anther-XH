import { NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { registerLimiter, getClientIp } from '@/lib/rate-limiter';
import { ClearanceTier } from '@prisma/client';

export const dynamic = 'force-dynamic';

const RegisterSchema = z.object({
  name: z.string().min(2, 'Full name & academic title are required.'),
  email: z.string().email('A valid institutional email address is required.'),
  password: z.string().min(8, 'Password must be at least 8 characters long.'),
  institution: z.string().min(3, 'Institutional affiliation is required.'),
  department: z.string().optional(),
  designation: z.string().optional(),
  orcidId: z.string().min(10, 'Valid ORCID identifier (e.g. 0000-0002-1825-0097) is required.'),
  projectTitle: z.string().optional(),
  moesGrantRef: z.string().optional(),
  fundingAgency: z.string().optional(),
  requestedTier: z.nativeEnum(ClearanceTier).optional(),
  justification: z.string().optional(),
  documentName: z.string().optional(),
  documentSizeMb: z.number().optional(),
  documentFormat: z.string().optional(),
  documentUrl: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    // Rate Limiting
    const clientIp = getClientIp(req);
    const limitCheck = registerLimiter.check(`register:${clientIp}`);
    if (!limitCheck.allowed) {
      return NextResponse.json({ error: limitCheck.error }, { status: 429 });
    }

    const rawBody = await req.json();
    const parseResult = RegisterSchema.safeParse(rawBody);
    if (!parseResult.success) {
      const firstError = parseResult.error.issues[0]?.message || 'Invalid registration payload.';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const {
      name,
      email,
      password,
      institution,
      department,
      designation,
      orcidId,
      projectTitle,
      moesGrantRef,
      fundingAgency,
      requestedTier,
      justification,
      documentName,
      documentSizeMb,
      documentFormat,
      documentUrl,
    } = parseResult.data;

    if (!name || name.trim().length < 2) {
      return NextResponse.json(
        { error: 'Full name & academic title are required.' },
        { status: 400 }
      );
    }

    if (!password || password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long.' },
        { status: 400 }
      );
    }

    if (!institution || institution.trim().length < 3) {
      return NextResponse.json(
        { error: 'Institutional affiliation is required.' },
        { status: 400 }
      );
    }

    if (!orcidId || orcidId.trim().length < 10) {
      return NextResponse.json(
        { error: 'Valid ORCID identifier (e.g. 0000-0002-1825-0097) is required.' },
        { status: 400 }
      );
    }

    // 2. Check if user already exists
    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email: email.toLowerCase().trim() }, { orcidId: orcidId.trim() }],
      },
    });

    if (existing) {
      if (existing.email === email.toLowerCase().trim()) {
        return NextResponse.json(
          { error: 'An account with this institutional email address already exists.' },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: 'An account with this ORCID identifier is already registered.' },
        { status: 400 }
      );
    }

    // 3. Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Map requested tier
    const validTiers: Record<string, ClearanceTier> = {
      TIER_1: ClearanceTier.TIER_1,
      TIER_2: ClearanceTier.TIER_2,
      TIER_3: ClearanceTier.TIER_3,
      TIER_4: ClearanceTier.TIER_4,
    };
    const mappedTier = (requestedTier && validTiers[requestedTier]) ? validTiers[requestedTier] : ClearanceTier.TIER_2;

    // 4. Create User with approvalStatus: PENDING and clearanceTier: TIER_1 (cannot access Tier 2-4 until approved!)
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        role: 'RESEARCHER',
        clearanceTier: ClearanceTier.TIER_1, // Default to Tier 1 until approved
        approvalStatus: 'PENDING',
        institution: institution.trim(),
        department: department?.trim() || 'Polar Research Division',
        designation: designation?.trim() || 'Research Scientist',
        orcidId: orcidId.trim(),
        moesGrantRef: moesGrantRef?.trim() || 'PROP-PENDING-EVAL',
      },
    });

    // 5. Create ClearanceRequest
    const clearanceRequest = await prisma.clearanceRequest.create({
      data: {
        userId: user.id,
        requestedTier: mappedTier,
        currentTier: ClearanceTier.TIER_1,
        status: 'PENDING',
        projectTitle: projectTitle?.trim() || 'Cryosphere & Paleoclimate Dynamics Investigation',
        grantNumber: moesGrantRef?.trim() || 'MOES-POLAR-2024-REQ',
        fundingAgency: fundingAgency?.trim() || 'Ministry of Earth Sciences (MoES) / NCPOR',
        justification:
          justification?.trim() ||
          'Scientific access requested for paleoclimatic ice-core stratigraphy and sensor telemetry.',
        documentName: documentName || 'Institutional_Endorsement_Letter.pdf',
        documentUrl: documentUrl || '/uploads/sample-endorsement.pdf',
        disclaimerNote: 'Sample content for demonstration',
      },
    });

    // 6. Record in TreatyAuditEntry
    const sealData = `${user.id}:${user.email}:${mappedTier}:${Date.now()}`;
    const sha256Seal = crypto.createHash('sha256').update(sealData).digest('hex');

    await prisma.treatyAuditEntry.create({
      data: {
        actorId: user.id,
        actionType: 'RESEARCHER_REGISTRATION_SUBMITTED',
        targetEntity: 'User',
        targetEntityId: user.id,
        sha256Seal,
        disclaimerNote: 'Sample content for demonstration',
        detailsJson: {
          userName: user.name,
          email: user.email,
          institution: user.institution,
          orcidId: user.orcidId,
          requestedTier: mappedTier,
          assignedTier: ClearanceTier.TIER_1,
          approvalStatus: 'PENDING',
          requestId: clearanceRequest.id,
        },
      },
    });

    return NextResponse.json({
      success: true,
      userId: user.id,
      requestId: clearanceRequest.id,
      approvalStatus: 'PENDING',
      message:
        'Registration submitted successfully. Your account is pending administrative approval for Tier 2–4 access.',
    });
  } catch (err: any) {
    console.error('Registration API Error:', err);
    return NextResponse.json(
      { error: err.message || 'Internal server error processing registration.' },
      { status: 500 }
    );
  }
}
