(function(){
  var WEB3FORMS_ACCESS_KEY = '3212dd48-f0c1-413e-b7fe-f0d8d3cae703';
  var ENDPOINT = 'https://api.web3forms.com/submit';

  function assertConfigured() {
    if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY === 'YOUR_WEB3FORMS_ACCESS_KEY') {
      throw new Error('Web3Forms access key is not configured.');
    }
  }

  function appendFields(formData, fields) {
    Object.keys(fields).forEach(function(key) {
      if (fields[key] !== undefined && fields[key] !== null) {
        formData.append(key, String(fields[key]));
      }
    });
  }

  async function submitWeb3Form(fields) {
    assertConfigured();

    var formData = new FormData();
    formData.append('access_key', WEB3FORMS_ACCESS_KEY);
    formData.append('from_name', 'Intellect Digital World');
    formData.append('botcheck', '');
    appendFields(formData, fields);

    var response = await fetch(ENDPOINT, {
      method: 'POST',
      body: formData
    });

    var result = {};
    try {
      result = await response.json();
    } catch (_) {
      result = { success: false, message: 'Invalid email service response.' };
    }

    if (!response.ok || result.success !== true) {
      throw new Error(result.message || 'Email sending failed.');
    }

    return result;
  }

  function buildTrainingMessage(data) {
    return `
New training registration received.

Name: ${data.name}
Email: ${data.email}
Phone: ${data.phone || 'Not provided'}
Location: ${data.location || 'Not provided'}
Training Mode: ${data.trainingMode || 'Not specified'}
Program: ${data.masterclass || data.program || 'Training'}
Schedule: ${data.schedule || 'Not provided'}
Payment Preference: ${data.payment || 'Not provided'}
Referral Source: ${data.referral || 'Not provided'}
Notes: ${data.notes || 'None'}
    `.trim();
  }

  function buildServiceMessage(data) {
    return `
New service request received.

Name: ${data.name}
Email: ${data.email}
Phone: ${data.phone || 'Not provided'}
Service: ${data.service || data.masterclass || 'Service'}
Message:
${data.message || data.notes || 'No message provided'}
    `.trim();
  }

  function buildContactMessage(data) {
    return `
New contact message received.

Name: ${data.name}
Email: ${data.email}
Subject: ${data.subject || 'General inquiry'}
Message:
${data.message || 'No message provided'}
    `.trim();
  }

  window.sendMasterclassEmail = function(data){
    return submitWeb3Form({
      subject: 'New Training Registration: ' + (data.masterclass || data.program || 'Training'),
      name: data.name,
      email: data.email,
      phone: data.phone || '',
      message: buildTrainingMessage(data)
    });
  };

  window.sendServiceApplicationEmail = function(data){
    return submitWeb3Form({
      subject: 'New Service Request: ' + (data.service || data.masterclass || 'Service'),
      name: data.name,
      email: data.email,
      phone: data.phone || '',
      message: buildServiceMessage(data)
    });
  };

  window.sendContactEmail = function(data){
    return submitWeb3Form({
      subject: 'New Contact Message: ' + (data.subject || 'Website Inquiry'),
      name: data.name,
      email: data.email,
      message: buildContactMessage(data)
    });
  };
})();
