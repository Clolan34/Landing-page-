# Salon booking website | LocalBoost

## Make a client copy

1. Extract the ZIP. Duplicate the whole folder and name the copy after your client.
2. Open **config.js** in a text editor such as VS Code. Change the salon name, location and homepage wording. Save, then open **index.html** in your browser. Refresh the page after each edit.
3. Under **services**, edit the treatments, durations, prices and descriptions. Copy an entire entry to add another treatment. Separate entries with a comma. The treatment cards, form choices and booking message all use this list.
4. To change the image, put the new photo in **assets/** and update **photo** and **photoAlt**. For a custom logo, add the file and set **logo**. Adjust the four brand colours under **colours**. Review **footerNote** before publishing.
5. Under **timeOptions**, enter the time preferences the stylist offers. The first is selected by default. The template is ready to preview with an empty WhatsApp number.

## Connect a real salon

Set **whatsappNumber** in config.js to the stylist’s business number including the country code. For a Ghanaian number, replace the initial domestic zero with 233. You may also set **bookingUrl** to the salon’s HTTPS calendar link.

With a connected number, the customer chooses a treatment and a date and taps **Continue to WhatsApp**. The customer presses **Send** in the stylist’s chat. The stylist replies to confirm availability. A blank number leaves the site in demo mode with a copyable message. No booking data is stored by the template.

## Publish

Upload the contents of this folder together to a static host. Open the published page on a phone and check the WhatsApp recipient before sharing it with customers. No build or paid software is required.

For layout changes, edit **style.css**. For structural changes, edit **index.html**. Everyday client changes only need **config.js**.
