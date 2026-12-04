<?php

namespace App;

enum OrderStatusActorType: string
{
    case Guest = 'guest';
    case Member = 'member';
    case Admin = 'admin';
    case System = 'system';
}
