"""WAV input for the Windows distribution of faster-whisper."""

import math

import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly


def decode_audio(input_file, sampling_rate=16000, split_stereo=False):
    rate, samples = wavfile.read(input_file)
    if not 1000 <= rate <= 384000:
        raise ValueError("Invalid WAV sampling rate")
    audio = samples.astype(np.float32)
    if samples.dtype.kind == "u":
        audio = (audio - 128) / 128
    elif samples.dtype.kind == "i":
        audio /= float(1 << (samples.dtype.itemsize * 8 - 1))
    if audio.ndim == 2 and not split_stereo:
        audio = audio.mean(axis=1)
    if rate != sampling_rate and audio.size:
        factor = math.gcd(rate, sampling_rate)
        audio = resample_poly(audio, sampling_rate // factor, rate // factor, axis=0)
    if split_stereo:
        if audio.ndim == 1:
            return audio, audio.copy()
        return audio[:, 0], audio[:, 1]
    return audio


def pad_or_trim(array, length=3000, *, axis=-1):
    """Return a fixed number of frames for the Whisper encoder."""
    values = np.moveaxis(array, axis, -1)
    if values.shape[-1] < length:
        widths = [(0, 0)] * (values.ndim - 1) + [(0, length - values.shape[-1])]
        values = np.pad(values, widths)
    return np.moveaxis(values[..., :length], -1, axis)
