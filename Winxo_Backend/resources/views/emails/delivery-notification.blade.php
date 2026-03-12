<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmation de Livraison</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f6f9; font-family: 'Segoe UI', Arial, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f9; padding: 40px 0;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); overflow:hidden;">
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #0a1e3d, #003250); padding: 30px 40px; text-align:center;">
                            <h1 style="color:#ffffff; margin:0; font-size:22px; font-weight:600;">
                                Confirmation de Livraison
                            </h1>
                            <p style="color:rgba(255,255,255,0.7); margin:8px 0 0; font-size:14px;">
                                {{ $delivery->technology_type ?? 'TPE' }} — {{ $delivery->code_sap }}
                            </p>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding: 30px 40px;">
                            <p style="color:#333; font-size:15px; line-height:1.6; margin:0 0 20px;">
                                Bonjour,<br>
                                Un formulaire de livraison a été créé. Veuillez vérifier les informations ci-dessous et confirmer la réception.
                            </p>

                            <!-- Info Table -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc; border-radius:8px; padding:20px; margin-bottom:24px;">
                                <tr>
                                    <td style="padding:20px;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="padding:6px 0; color:#6b7280; font-size:13px; width:40%;">Code SAP</td>
                                                <td style="padding:6px 0; color:#111827; font-size:14px; font-weight:600;">{{ $delivery->code_sap }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; color:#6b7280; font-size:13px;">Superviseur</td>
                                                <td style="padding:6px 0; color:#111827; font-size:14px; font-weight:600;">{{ $delivery->superviseur }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; color:#6b7280; font-size:13px;">Technologie</td>
                                                <td style="padding:6px 0; color:#111827; font-size:14px; font-weight:600;">{{ $delivery->technology_type }}</td>
                                            </tr>

                                            @if($delivery->technology_type === 'TPE')
                                                <tr>
                                                    <td style="padding:6px 0; color:#6b7280; font-size:13px;">Modèle TPE</td>
                                                    <td style="padding:6px 0; color:#111827; font-size:14px; font-weight:600;">{{ $delivery->type_tpe }}</td>
                                                </tr>
                                                <tr>
                                                    <td style="padding:6px 0; color:#6b7280; font-size:13px;">N° de Série TPE</td>
                                                    <td style="padding:6px 0; color:#111827; font-size:14px; font-weight:600;">{{ $delivery->tpe_num_serie ?? 'N/A' }}</td>
                                                </tr>
                                            @endif

                                            @if($delivery->technology_type === 'Fusion')
                                                <tr>
                                                    <td style="padding:6px 0; color:#6b7280; font-size:13px;">N° de Série Fusion</td>
                                                    <td style="padding:6px 0; color:#111827; font-size:14px; font-weight:600;">{{ $delivery->fusion_num_serie ?? 'N/A' }}</td>
                                                </tr>
                                                <tr>
                                                    <td style="padding:6px 0; color:#6b7280; font-size:13px;">Version Fusion</td>
                                                    <td style="padding:6px 0; color:#111827; font-size:14px; font-weight:600;">{{ $delivery->fusion_version ?? 'N/A' }}</td>
                                                </tr>
                                            @endif

                                            @if($delivery->technology_type === 'SIM')
                                                <tr>
                                                    <td style="padding:6px 0; color:#6b7280; font-size:13px;">N° d'Appel SIM</td>
                                                    <td style="padding:6px 0; color:#111827; font-size:14px; font-weight:600;">{{ $delivery->sim_num_appel ?? 'N/A' }}</td>
                                                </tr>
                                                <tr>
                                                    <td style="padding:6px 0; color:#6b7280; font-size:13px;">Série SIM</td>
                                                    <td style="padding:6px 0; color:#111827; font-size:14px; font-weight:600;">{{ $delivery->sim_serie ?? 'N/A' }}</td>
                                                </tr>
                                                <tr>
                                                    <td style="padding:6px 0; color:#6b7280; font-size:13px;">Opérateur</td>
                                                    <td style="padding:6px 0; color:#111827; font-size:14px; font-weight:600;">{{ $delivery->sim_operator ?? 'N/A' }}</td>
                                                </tr>
                                            @endif
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <!-- CTA Button -->
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center" style="padding: 10px 0 20px;">
                                        <a href="{{ $confirmationUrl }}"
                                           style="display:inline-block; background:linear-gradient(135deg, #96c11f, #7ba819); color:#ffffff; text-decoration:none; padding:14px 36px; border-radius:8px; font-size:15px; font-weight:600; letter-spacing:0.3px;">
                                            Confirmer la livraison
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="color:#9ca3af; font-size:12px; text-align:center; margin:0;">
                                Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br>
                                <a href="{{ $confirmationUrl }}" style="color:#3b82f6; word-break:break-all;">{{ $confirmationUrl }}</a>
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background:#f8fafc; padding:20px 40px; text-align:center; border-top:1px solid #e5e7eb;">
                            <p style="color:#9ca3af; font-size:12px; margin:0;">
                                © {{ date('Y') }} Winxo Group — Gestion des Livraisons
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
