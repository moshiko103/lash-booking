
    // Google Sheets Web App URLs
    const WEB_APP_URL = 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL';
    const FETCH_APPOINTMENTS_URL = `${WEB_APP_URL}?action=getAppointments`;
    
    class BookingCalendar {
      constructor() {
        this.currentDate = new Date();
        this.selectedDate = null;
        this.selectedTime = null;
        this.currentMonth = this.currentDate.getMonth();
        this.currentYear = this.currentDate.getFullYear();
        
        // Form data
        this.fullName = '';
        this.phoneNumber = '';
        this.notes = '';
        
        // Validation state
        this.isNameValid = false;
        this.isPhoneValid = false;
        
        // Existing appointments data
        this.existingAppointments = new Map(); // Map of date strings to array of time strings
        
        this.init();
      }

      async init() {
        // Show loading spinner
        this.showLoadingSpinner();
        
        await this.fetchExistingAppointments();
        this.renderCalendar();
        this.bindEvents();
      }

      showLoadingSpinner() {
        const calendarGrid = document.getElementById('calendarGrid');
        
        // Create loading spinner element
        const loadingSpinner = document.createElement('div');
        loadingSpinner.className = 'loading-spinner';
        loadingSpinner.id = 'loadingSpinner';
        loadingSpinner.innerHTML = '<div class="spinner"></div><div class="loading-text">טוען תורים...</div>';
        
        // Clear calendar and show spinner
        calendarGrid.innerHTML = '';
        calendarGrid.appendChild(loadingSpinner);
        
        // Ensure the spinner is visible and centered
        loadingSpinner.style.display = 'flex';
        loadingSpinner.style.position = 'relative';
        loadingSpinner.style.zIndex = '10';
      }

      hideLoadingSpinner() {
        const loadingSpinner = document.getElementById('loadingSpinner');
        if (loadingSpinner) {
          loadingSpinner.remove();
        }
      }

      async fetchExistingAppointments() {
        try {
          const response = await fetch(FETCH_APPOINTMENTS_URL);
          if (response.ok) {
            const data = await response.json();
            if (data.appointments) {
              // Clear existing appointments
              this.existingAppointments.clear();
              
              // Process appointments data
              data.appointments.forEach(appointment => {
                const dateKey = appointment.date; // Format: DD-MM-YYYY
                const timeKey = appointment.time; // Format: HH:MM
                
                if (!this.existingAppointments.has(dateKey)) {
                  this.existingAppointments.set(dateKey, []);
                }
                this.existingAppointments.get(dateKey).push(timeKey);
              });
            }
          }
        } catch (error) {
          console.error('Error fetching existing appointments:', error);
        }
      }

      formatDateForKey(date) {
        return String(date.getDate()).padStart(2, '0') + "-" +
               String(date.getMonth() + 1).padStart(2, '0') + "-" +
               date.getFullYear();
      }

      isDateFullyBooked(date) {
        const dateKey = this.formatDateForKey(date);
        const bookedTimes = this.existingAppointments.get(dateKey) || [];
        
        // Calculate total available time slots for a weekday
        const startHour = 8;
        const endHour = 19;
        const interval = 40; // minutes
        let totalSlots = 0;
        
        for (let hour = startHour; hour < endHour; hour++) {
          for (let minute = 0; minute < 60; minute += interval) {
            totalSlots++;
          }
        }
        
        // If all slots are booked, the date is fully booked
        return bookedTimes.length >= totalSlots;
      }

      renderCalendar() {
        // Hide loading spinner
        this.hideLoadingSpinner();
        
        const calendarGrid = document.getElementById('calendarGrid');
        const currentMonthEl = document.getElementById('currentMonth');
        const prevBtn = document.getElementById('prevMonth');
        const nextBtn = document.getElementById('nextMonth');
         
         // Update month display
         const monthNames = [
           'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
           'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'
         ];
         currentMonthEl.textContent = `${monthNames[this.currentMonth]} ${this.currentYear}`;
         
         // Check navigation button states
         const currentDate = new Date();
         const currentMonthDate = new Date(this.currentYear, this.currentMonth, 1);
         
         // Calculate 3 months from current month for navigation
         const maxMonth = currentDate.getMonth() + 3;
         const maxYear = currentDate.getFullYear();
         
         // Disable/enable previous button - prevent going to past months
         if (currentMonthDate <= new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)) {
           prevBtn.disabled = true;
           prevBtn.style.opacity = '0.5';
         } else {
           prevBtn.disabled = false;
           prevBtn.style.opacity = '1';
         }
         
         // Disable/enable next button
         if ((this.currentYear > maxYear) || (this.currentYear === maxYear && this.currentMonth >= maxMonth)) {
           nextBtn.disabled = true;
           nextBtn.style.opacity = '0.5';
         } else {
           nextBtn.disabled = false;
           nextBtn.style.opacity = '1';
         }
         
         // Clear grid
         calendarGrid.innerHTML = '';
        
        // Add day headers
        const dayHeaders = ['א\'', 'ב\'', 'ג\'', 'ד\'', 'ה\'', 'ו\'', 'ש\''];
        dayHeaders.forEach(day => {
          const dayHeader = document.createElement('div');
          dayHeader.className = 'calendar-day-header';
          dayHeader.textContent = day;
          calendarGrid.appendChild(dayHeader);
        });
        
        // Get first day of month and number of days
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());
        
        // Generate calendar days
        for (let i = 0; i < 42; i++) {
          const date = new Date(startDate);
          date.setDate(startDate.getDate() + i);
          
          const dayEl = document.createElement('div');
          dayEl.className = 'calendar-day';
          
          // Check if it's current month
          if (date.getMonth() === this.currentMonth) {
            dayEl.textContent = date.getDate();
            
            // Check if it's weekend (Friday = 5, Saturday = 6)
            const isWeekend = date.getDay() === 5 || date.getDay() === 6;
            if (isWeekend) {
              dayEl.classList.add('weekend');
            }
            
            // Check if it's today
            const today = new Date();
            if (date.toDateString() === today.toDateString()) {
              dayEl.classList.add('selected');
            }
            
            // Check if date is in the past or beyond 3 months from current month
            const todayForComparison = new Date();
            todayForComparison.setHours(0, 0, 0, 0);
            
            // Calculate 3 months from current month (e.g., August -> November)
            // We want to allow the entire 3rd month, so we calculate the first day of the 4th month
            const threeMonthsFromCurrentMonth = new Date(todayForComparison.getFullYear(), todayForComparison.getMonth() + 4, 0);
            
            // Check if date is fully booked
            const dateKey = this.formatDateForKey(date);
            const isFullyBooked = this.isDateFullyBooked(date);
            
                         // Weekend days are always disabled (blocked)
             if (isWeekend) {
               dayEl.classList.add('disabled');
               dayEl.title = 'אין זמינות בסופי שבוע';
             } else if (date < todayForComparison || date > threeMonthsFromCurrentMonth) {
               dayEl.classList.add('disabled');
             } else if (isFullyBooked) {
               // Fully booked days are clickable but styled differently
               dayEl.classList.add('fully-booked');
               dayEl.title = 'כל התורים תפוסים';
               dayEl.addEventListener('click', () => this.selectDate(date, dayEl));
             } else {
               dayEl.addEventListener('click', () => this.selectDate(date, dayEl));
             }
          } else {
            dayEl.classList.add('disabled');
          }
          
          calendarGrid.appendChild(dayEl);
        }
      }

      selectDate(date, dayElement) {
        // Remove previous selection
        document.querySelectorAll('.calendar-day.selected').forEach(el => {
          el.classList.remove('selected');
        });
        
        // Add selection to clicked date
        if (dayElement) {
          dayElement.classList.add('selected');
        }
        this.selectedDate = date;
        
        // Reset time selection
        this.selectedTime = null;
        document.getElementById('confirmBooking').disabled = true;
        
        // Show time slots
        this.showTimeSlots(date);
      }

      showTimeSlots(date) {
        const timeSlotsSection = document.getElementById('timeSlotsSection');
        const timeSlotsTitle = document.getElementById('timeSlotsTitle');
        const timeSlots = document.getElementById('timeSlots');
        
        // Update title
        const monthNames = [
          'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
          'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'
        ];
        timeSlotsTitle.textContent = `בחירת שעה - ${date.getDate()} ב${monthNames[date.getMonth()]}`;
        
        // Clear time slots
        timeSlots.innerHTML = '';
        
        // Check if it's weekend (Friday or Saturday)
        const isWeekend = date.getDay() === 5 || date.getDay() === 6;
        
        // Check if date is fully booked
        const dateKey = this.formatDateForKey(date);
        const bookedTimes = this.existingAppointments.get(dateKey) || [];
        const isFullyBooked = this.isDateFullyBooked(date);
        
                 if (isFullyBooked) {
           const noSlots = document.createElement('div');
           noSlots.style.gridColumn = '1 / -1';
           noSlots.style.textAlign = 'center';
           noSlots.style.padding = '2rem';
           noSlots.style.color = '#666';
           noSlots.textContent = 'כל התורים תפוסים ביום זה';
           timeSlots.appendChild(noSlots);
         } else {
          // Generate time slots from 8:00 to 19:00 in 40-minute increments
          const startHour = 8;
          const endHour = 19;
          const interval = 40; // minutes
          const now = new Date();
          const isToday = date.toDateString() === now.toDateString();
          
          for (let hour = startHour; hour < endHour; hour++) {
            for (let minute = 0; minute < 60; minute += interval) {
              const timeSlot = document.createElement('div');
              timeSlot.className = 'time-slot';
              
              const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
              timeSlot.textContent = timeString;
              
              // Check if this time slot is already booked
              const isBooked = bookedTimes.includes(timeString);
              
              if (isBooked) {
                timeSlot.classList.add('disabled');
                timeSlot.title = 'תור תפוס';
              } else if (isToday) {
                const slotDateTime = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute);
                if (slotDateTime <= now) {
                  timeSlot.classList.add('disabled');
                } else {
                  timeSlot.addEventListener('click', () => this.selectTimeSlot(timeSlot, timeString));
                }
              } else {
                timeSlot.addEventListener('click', () => this.selectTimeSlot(timeSlot, timeString));
              }
              timeSlots.appendChild(timeSlot);
            }
          }
        }
        
        // Show time slots section
        timeSlotsSection.style.display = 'block';
        
        // Scroll to time slots section
        timeSlotsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      selectTimeSlot(slotElement, timeString) {
        // Remove previous selection
        document.querySelectorAll('.time-slot.selected').forEach(el => {
          el.classList.remove('selected');
        });
        
        // Add selection
        slotElement.classList.add('selected');
        this.selectedTime = timeString;
        
        // Enable booking button
        document.getElementById('confirmBooking').disabled = false;
      }

             bindEvents() {
         // Navigation buttons
         document.getElementById('prevMonth').addEventListener('click', () => {
           // Prevent going back to past months
           const currentDate = new Date();
           const currentMonthDate = new Date(this.currentYear, this.currentMonth, 1);
           
           // Only allow navigation if we're not at the current month
           if (currentMonthDate > new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)) {
             const newMonth = this.currentMonth - 1;
             const newYear = this.currentYear;
             let adjustedMonth = newMonth;
             let adjustedYear = newYear;
             
             if (newMonth < 0) {
               adjustedMonth = 11;
               adjustedYear = newYear - 1;
             }
             
             // Check if the target month is not in the past
             const targetDate = new Date(adjustedYear, adjustedMonth, 1);
             if (targetDate >= new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)) {
               this.currentMonth = adjustedMonth;
               this.currentYear = adjustedYear;
               this.renderCalendar();
             }
           }
         });
         
         document.getElementById('nextMonth').addEventListener('click', () => {
           // Check if going forward would exceed 3 months from current month
           const newMonth = this.currentMonth + 1;
           const newYear = this.currentYear;
           let adjustedMonth = newMonth;
           let adjustedYear = newYear;
           
           if (newMonth > 11) {
             adjustedMonth = 0;
             adjustedYear = newYear + 1;
           }
           
           // Check if the target month is within 3 months from current month
           const currentDate = new Date();
           const targetMonth = adjustedMonth;
           const targetYear = adjustedYear;
           
           // Calculate 3 months from current month (allow up to and including the 3rd month)
           const maxMonth = currentDate.getMonth() + 3;
           const maxYear = currentDate.getFullYear();
           
           // Check if target month is within the allowed range (up to and including 3 months from current)
           if ((targetYear < maxYear) || (targetYear === maxYear && targetMonth <= maxMonth)) {
             this.currentMonth = adjustedMonth;
             this.currentYear = adjustedYear;
             this.renderCalendar();
           }
         });
        
        // Continue to booking details
        document.getElementById('confirmBooking').addEventListener('click', () => {
          if (this.selectedDate && this.selectedTime) {
            this.showBookingDetails();
          }
        });

        // Back to time slots
        document.getElementById('backToTimeSlots').addEventListener('click', () => {
          this.hideBookingDetails();
        });

        // Final confirm booking
        document.getElementById('finalConfirmBooking').addEventListener('click', () => {
          if (this.validateForm()) {
            this.confirmBooking();
          }
        });

        // Form validation
        document.getElementById('fullName').addEventListener('input', (e) => {
          this.validateFullName(e.target.value);
          this.validateForm();
        });

        document.getElementById('phoneNumber').addEventListener('input', (e) => {
          this.formatPhoneNumber(e.target);
          this.validatePhoneNumber(e.target.value);
          this.validateForm();
        });

        // הוספת האזנה לשדה הערות
        document.getElementById('notes').addEventListener('input', (e) => {
          this.notes = e.target.value.trim();
        });
      }

      showBookingDetails() {
        // Update summary
        this.updateBookingSummary();
        
        // Hide time slots section
        document.getElementById('timeSlotsSection').style.display = 'none';
        
        // Show booking details section
        document.getElementById('bookingDetailsSection').style.display = 'block';
        
        // Scroll to booking details section
        document.getElementById('bookingDetailsSection').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      hideBookingDetails() {
        // Hide booking details section
        document.getElementById('bookingDetailsSection').style.display = 'none';
        
        // Show time slots section
        document.getElementById('timeSlotsSection').style.display = 'block';
        
        // Scroll to time slots section
        document.getElementById('timeSlotsSection').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      updateBookingSummary() {
        const monthNames = [
          'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
          'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'
        ];
        
        const dayNames = [
          'ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'
        ];
        
        const dateString =  String(this.selectedDate.getDate()).padStart(2, '0') + "-" +
                            String(this.selectedDate.getMonth() + 1).padStart(2, '0') + "-" +
                            this.selectedDate.getFullYear() ;
        const dayString = dayNames[this.selectedDate.getDay()];
        
        document.getElementById('summaryDate').textContent = dateString;
        document.getElementById('summaryDay').textContent = dayString;
        document.getElementById('summaryTime').textContent = this.selectedTime;
      }

      validateFullName(value) {
        const nameInput = document.getElementById('fullName');
        const validationMsg = document.getElementById('fullNameValidation');
        
        // Remove any non-Hebrew/English letters, spaces, and common name characters
        const cleanValue = value.replace(/[^א-תa-zA-Z\s\-'\.]/g, '');
        
        // Update input value if it was changed
        if (cleanValue !== value) {
          nameInput.value = cleanValue;
        }
        
        const trimmedValue = cleanValue.trim();
        
        // Validation rules
        const hasMinLength = trimmedValue.length >= 2;
        const hasValidChars = /^[א-תa-zA-Z\s\-'\.]+$/.test(trimmedValue);
        const hasMultipleWords = trimmedValue.split(/\s+/).length >= 2;
        
        if (trimmedValue === '') {
          this.showValidationMessage(validationMsg, '', '');
          nameInput.classList.remove('valid', 'invalid');
          this.isNameValid = false;
        } else if (!hasValidChars) {
          this.showValidationMessage(validationMsg, 'error', 'שם יכול להכיל רק אותיות, רווחים, מקפים ונקודות');
          nameInput.classList.remove('valid');
          nameInput.classList.add('invalid');
          this.isNameValid = false;
        } else if (!hasMinLength) {
          this.showValidationMessage(validationMsg, 'error', 'שם חייב להכיל לפחות 2 תווים');
          nameInput.classList.remove('valid');
          nameInput.classList.add('invalid');
          this.isNameValid = false;
        } else if (!hasMultipleWords) {
          this.showValidationMessage(validationMsg, 'error', 'יש להזין שם מלא (שם פרטי ושם משפחה)');
          nameInput.classList.remove('valid');
          nameInput.classList.add('invalid');
          this.isNameValid = false;
        } else {
          this.showValidationMessage(validationMsg, '', '');
          nameInput.classList.remove('invalid', 'valid');
          this.isNameValid = true;
        }
        
        this.fullName = trimmedValue;
      }

      formatPhoneNumber(input) {
        let value = input.value.replace(/\D/g, ''); // Remove all non-digits
        
        // Limit to 10 digits (Israeli phone number format)
        if (value.length > 10) {
          value = value.substring(0, 10);
        }
        
        // Format: XXX-XXXXXXX
        if (value.length >= 3) {
          value = value.substring(0, 3) + '-' + value.substring(3);
        }
        
        input.value = value;
      }

      validatePhoneNumber(value) {
        const phoneInput = document.getElementById('phoneNumber');
        const validationMsg = document.getElementById('phoneNumberValidation');
        
        // Remove formatting for validation
        const cleanValue = value.replace(/\D/g, '');
        
        // Validation rules
        const hasCorrectLength = cleanValue.length === 10;
        const startsWithValidPrefix = /^05[0-9]/.test(cleanValue);
        
        if (cleanValue === '') {
          this.showValidationMessage(validationMsg, '', '');
          phoneInput.classList.remove('valid', 'invalid');
          this.isPhoneValid = false;
        } else if (!hasCorrectLength) {
          this.showValidationMessage(validationMsg, 'error', 'מספר טלפון חייב להכיל 10 ספרות');
          phoneInput.classList.remove('valid');
          phoneInput.classList.add('invalid');
          this.isPhoneValid = false;
        } else if (!startsWithValidPrefix) {
          this.showValidationMessage(validationMsg, 'error', 'מספר טלפון חייב להתחיל ב-05');
          phoneInput.classList.remove('valid');
          phoneInput.classList.add('invalid');
          this.isPhoneValid = false;
        } else {
          this.showValidationMessage(validationMsg, '', '');
          phoneInput.classList.remove('invalid', 'valid');
          this.isPhoneValid = true;
        }
        
        this.phoneNumber = value;
      }

      showValidationMessage(element, type, message) {
        element.textContent = message;
        element.className = 'validation-message';
        
        if (type === 'error') {
          element.classList.add('show', 'error');
        }
      }

      validateForm() {
        const finalConfirmBtn = document.getElementById('finalConfirmBooking');
        
        // Enable/disable final confirm button
        if (this.isNameValid && this.isPhoneValid) {
          finalConfirmBtn.disabled = false;
          return true;
        } else {
          finalConfirmBtn.disabled = true;
          return false;
        }
      }

      confirmBooking() {
        const monthNames = [
          'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
          'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'
        ];
        const dayNames = [
          'ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'
        ];

        const dateString = String(this.selectedDate.getDate()).padStart(2, '0') + "-" +
                            String(this.selectedDate.getMonth() + 1).padStart(2, '0') + "-" +
                            this.selectedDate.getFullYear() ;
        const dayString = dayNames[this.selectedDate.getDay()];

        const payload = {
          date: dateString,
          day: dayString,
          time: this.selectedTime,
          fullName: this.fullName,
          phoneNumber: this.phoneNumber,
          notes: this.notes || ''
        };

        const btn = document.getElementById('finalConfirmBooking');
        const prevText = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'שולח...';

        fetch(WEB_APP_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: new URLSearchParams(payload),
        })
        .then(async res => {
          let body = {};
          try { body = await res.json(); } catch (_) {}
          if (!res.ok || (body && body.ok === false)) {
            if (body && body.error === 'already_booked') {
              throw new Error('already_booked');
            }
            throw new Error('request_failed');
          }

          // success
          alert('ההזמנה נשלחה בהצלחה! נציג יצור איתך קשר לאישור סופי.');

          // Reset the booking form and return to initial state
          this.resetBooking();

          // Reset calendar to current month
          this.currentMonth = new Date().getMonth();
          this.currentYear = new Date().getFullYear();

          // Show loading spinner and refresh appointments data
          this.showLoadingSpinner();
          await this.fetchExistingAppointments();
          this.renderCalendar();

          // Scroll back to top of calendar
          document.querySelector('.booking-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
        })
        .catch((error) => {
          if (String(error && error.message) === 'already_booked') {
            alert('התור שבחרת נתפס ממש עכשיו. בחר/י שעה אחרת בבקשה.');
            this.showLoadingSpinner();
            this.fetchExistingAppointments().then(() => this.renderCalendar());
          } else {
            console.error('Booking error:', error);
            alert('אירעה שגיאה בשליחת ההזמנה. נסה/י שוב בעוד רגע.');
          }
        })
        .finally(() => {
          btn.textContent = prevText;
          btn.disabled = false;
        });
      }

      resetBooking() {
        // Hide all sections
        document.getElementById('timeSlotsSection').style.display = 'none';
        document.getElementById('bookingDetailsSection').style.display = 'none';
        
        // Reset selections
        this.selectedDate = null;
        this.selectedTime = null;
        this.fullName = '';
        this.phoneNumber = '';
        this.notes = '';
        
        // Reset validation state
        this.isNameValid = false;
        this.isPhoneValid = false;
        
        // Reset form
        document.getElementById('fullName').value = '';
        document.getElementById('phoneNumber').value = '';
        document.getElementById('notes').value = '';
        
        // Clear validation messages and classes
        document.getElementById('fullName').classList.remove('valid', 'invalid');
        document.getElementById('phoneNumber').classList.remove('valid', 'invalid');
        document.getElementById('fullNameValidation').className = 'validation-message';
        document.getElementById('phoneNumberValidation').className = 'validation-message';
        
        // Reset buttons
        document.getElementById('confirmBooking').disabled = true;
        document.getElementById('finalConfirmBooking').disabled = true;
        
        // Remove selections from calendar
        document.querySelectorAll('.calendar-day.selected').forEach(el => {
          el.classList.remove('selected');
        });
        
        // Remove selections from time slots
        document.querySelectorAll('.time-slot.selected').forEach(el => {
          el.classList.remove('selected');
        });
      }
    }

    // Initialize calendar when page loads
    document.addEventListener('DOMContentLoaded', () => {
      new BookingCalendar();
    });

