<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Complete Your G59 Merch Order</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
        <tr>
            <td style="padding: 20px 0;">
                <table align="center" width="600" cellspacing="0" cellpadding="0" border="0" style="background-color: #ffffff; margin: 0 auto; border-radius: 8px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);">
                    <!-- Header -->
                    <tr>
                        <td style="background-color: #000000; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                            <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold;">G59 Merch</h1>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 30px;">
                            <h2 style="color: #333333; margin-top: 0;">Complete Your Order</h2>
                            
                            <p style="color: #555555; line-height: 1.5;">Hello <?php echo htmlspecialchars($customerName); ?>,</p>
                            
                            <p style="color: #555555; line-height: 1.5;">Thank you for your purchase! Your payment has been successfully processed.</p>
                            
                            <p style="color: #555555; line-height: 1.5;">To complete your order, we need your shipping address. Please click the button below to provide your shipping details:</p>
                            
                            <div style="text-align: center; margin: 30px 0;">
                                <a href="<?php echo htmlspecialchars($addressFormUrl); ?>?ref=<?php echo htmlspecialchars($orderReference); ?>&source=email" style="background-color: #000000; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block; font-size: 16px;">
                                    Complete Shipping Information
                                </a>
                            </div>
                            
                            <table width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f9f9f9; border-radius: 4px; margin: 20px 0;">
                                <tr>
                                    <td style="padding: 15px;">
                                        <p style="margin: 0; color: #555555;">
                                            <strong>Order Reference:</strong> <?php echo htmlspecialchars($orderReference); ?>
                                        </p>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style="color: #555555; line-height: 1.5;">If you have any questions or need assistance, please contact our customer support.</p>
                            
                            <p style="color: #555555; line-height: 1.5;">Thank you for shopping with G59 Merch!</p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f4f4f4; padding: 20px; text-align: center; border-radius: 0 0 8px 8px;">
                            <p style="margin: 0; color: #777777; font-size: 12px;">© 2023 G59 Merch. All rights reserved.</p>
                            <p style="margin: 10px 0 0; color: #777777; font-size: 12px;">If you did not make this purchase, please contact us immediately.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
