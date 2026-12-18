from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .models import Photos
from hotel_management_system.models import Booking


@login_required(login_url="/login/")
def members_View(request):
    if request.method == 'POST':
        title = request.POST.get('title', '').strip()
        location = request.POST.get('location', '').strip()
        description = request.POST.get('description', '').strip()
        photo = request.FILES.get('photo')

        if not title:
            messages.error(request, 'Empty Title.')
        elif not location:
            messages.error(request, 'Empty location.')
        elif not description:
            messages.error(request, 'Empty description.')
        elif not photo:
            messages.error(request, 'Photo file is required.')
        else:
            Photos.objects.create(
                title=title,
                location=location,
                description=description,
                file=photo,
                user=request.user,
            )
            messages.success(request, 'Photo uploaded successfully!')
            return redirect('members')

    data = Photos.objects.filter(user=request.user).order_by('-id')
    booking = Booking.objects.filter(user=request.user).select_related('room', 'room__Category').order_by('-check_in')

    photo_count = data.count()
    booking_count = booking.count()
    unique_locations = len({p.location.strip().lower() for p in data if p.location})

    # Dynamic Himalayan Explorer Elevation based on stays & captures
    elevation_m = min(1400 + (booking_count * 950) + (photo_count * 480), 8848)
    elevation_pct = min(int((elevation_m / 8848) * 100), 100)
    if elevation_m >= 7500:
        explorer_rank = 'Sagarmatha Summiteer'
    elif elevation_m >= 5000:
        explorer_rank = 'Kala Patthar Alpinist'
    elif elevation_m >= 3400:
        explorer_rank = 'Namche Trailblazer'
    elif elevation_m >= 2200:
        explorer_rank = 'Pokhara Horizon Seeker'
    else:
        explorer_rank = 'Kathmandu Valley Wanderer'

    context = {
        "photoData": data,
        "booking": booking,
        "unique_locations": unique_locations,
        "elevation_m": elevation_m,
        "elevation_pct": elevation_pct,
        "explorer_rank": explorer_rank,
    }
    return render(request, 'members.html', context)
